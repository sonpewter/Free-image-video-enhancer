import { EnhancementSettings, ProcessingStep } from '../types';

/**
 * Loads an image from a URL or data URI and returns an HTMLImageElement
 */
export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error('Failed to load image. Make sure it is a valid format.'));
    img.src = url;
  });
}

/**
 * Sleep helper to yield execution of the main thread and let UI repaint
 */
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Enhance the image using HTML5 Canvas pixel manipulation.
 */
export async function enhanceImage(
  imageSrc: string,
  settings: EnhancementSettings,
  onProgress: (step: ProcessingStep, percentage: number) => void
): Promise<string> {
  try {
    // 1. Loading the source image
    onProgress('loading', 10);
    const img = await loadImage(imageSrc);
    await delay(300);

    const originalWidth = img.naturalWidth || img.width;
    const originalHeight = img.naturalHeight || img.height;

    // Determine target dimensions based on upscale setting
    const targetWidth = originalWidth * settings.upscale;
    const targetHeight = originalHeight * settings.upscale;

    // 2. Upscaling
    onProgress('upscaling', 25);
    await delay(300);

    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    
    if (!ctx) {
      throw new Error('Could NOT construct 2D Canvas Context');
    }

    // High quality scaling settings
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
    let workData = new ImageData(
      new Uint8ClampedArray(imgData.data),
      targetWidth,
      targetHeight
    );

    // 3. Denoising (Bilateral approximation)
    if (settings.denoise > 0) {
      onProgress('denoising', 45);
      await delay(400);
      workData = applyBilateralDenoise(imgData, workData, settings.denoise);
      // Update intermediate state
      imgData = new ImageData(
        new Uint8ClampedArray(workData.data),
        targetWidth,
        targetHeight
      );
    }

    // 4. Sharpening (Convolution matrix)
    if (settings.sharpen > 0) {
      onProgress('sharpening', 65);
      await delay(400);
      workData = applyConvolutionSharpen(imgData, workData, settings.sharpen);
      imgData = new ImageData(
        new Uint8ClampedArray(workData.data),
        targetWidth,
        targetHeight
      );
    }

    // 5. Adjusting colors, contrast, brightness, autoColor
    if (
      settings.brightness !== 0 ||
      settings.contrast !== 0 ||
      settings.saturation !== 0 ||
      settings.autoColor
    ) {
      onProgress('adjusting_colors', 85);
      await delay(300);
      workData = applyColorAdjustments(
        imgData,
        workData,
        settings.brightness,
        settings.contrast,
        settings.saturation,
        settings.autoColor
      );
    }

    // Render back custom filtered pixel buffer to canvas
    ctx.putImageData(workData, 0, 0);

    // Realism AI Engine processing (Facial, Lighting, DSLR Camera, Weather Environment)
    if (settings.realism && settings.realism.enabled) {
      onProgress('realism_facial', 75);
      await delay(250);
      const { applyRealismToImage } = await import('./realismEngine');
      await applyRealismToImage(canvas, settings.realism, (progress) => {
        if (progress < 25) {
          onProgress('realism_facial', 75 + Math.floor(progress * 0.1));
        } else if (progress < 50) {
          onProgress('realism_lighting', 78 + Math.floor((progress - 25) * 0.1));
        } else if (progress < 75) {
          onProgress('realism_camera', 81 + Math.floor((progress - 50) * 0.15));
        } else {
          onProgress('realism_environment', 85 + Math.floor((progress - 75) * 0.2));
        }
      });
      // Reinstate workData image state after canvas painting updates
      imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
      workData = new ImageData(
        new Uint8ClampedArray(imgData.data),
        targetWidth,
        targetHeight
      );
    }

    // 6. Compositing (Watermark / UI overlay details)
    if (settings.watermark) {
      onProgress('compositing', 95);
      await delay(200);
      drawWatermark(ctx, targetWidth, targetHeight);
    }

    // 7. Extract as High Quality PNG data URI
    onProgress('saving', 100);
    await delay(200);

    const resultUrl = canvas.toDataURL('image/png', 1.0);
    return resultUrl;
  } catch (error) {
    console.error('Enhancement processing error:', error);
    throw error;
  }
}

/**
 * Applies a highly effective bilateral noise-reduction filter.
 * Smoothes out grain/noise in homeogenous areas while preserving edges.
 */
function applyBilateralDenoise(
  src: ImageData,
  dest: ImageData,
  strength: number
): ImageData {
  const width = src.width;
  const height = src.height;
  const srcPixels = src.data;
  const destPixels = dest.data;

  // Map slider value (1-100) to range parameters
  // Maximum range radius (spatial sigma) is 2. Range sigma is intensity tolerance.
  const spatialRadius = strength > 50 ? 2 : 1;
  const intensitySigmaSquare = Math.pow((101 - strength) * 0.4 + 10, 2);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = srcPixels[idx];
      const g = srcPixels[idx + 1];
      const b = srcPixels[idx + 2];
      const a = srcPixels[idx + 3];

      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let totalWeight = 0;

      // Scan neighborhood
      for (let ky = -spatialRadius; ky <= spatialRadius; ky++) {
        const ny = Math.min(Math.max(y + ky, 0), height - 1);
        for (let kx = -spatialRadius; kx <= spatialRadius; kx++) {
          const nx = Math.min(Math.max(x + kx, 0), width - 1);
          
          const nidx = (ny * width + nx) * 4;
          const nr = srcPixels[nidx];
          const ng = srcPixels[nidx + 1];
          const nb = srcPixels[nidx + 2];

          // Compute intensity distance (color distance)
          const colorDistSq = 
            Math.pow(r - nr, 2) + 
            Math.pow(g - ng, 2) + 
            Math.pow(b - nb, 2);

          // Bilateral range weight
          const weight = Math.exp(-colorDistSq / intensitySigmaSquare);

          sumR += nr * weight;
          sumG += ng * weight;
          sumB += nb * weight;
          totalWeight += weight;
        }
      }

      destPixels[idx] = totalWeight > 0 ? sumR / totalWeight : r;
      destPixels[idx + 1] = totalWeight > 0 ? sumG / totalWeight : g;
      destPixels[idx + 2] = totalWeight > 0 ? sumB / totalWeight : b;
      destPixels[idx + 3] = a; // Keep original transparency
    }
  }

  return dest;
}

/**
 * Applies a 3x3 Sharpening Convolution Matrix.
 * Matrix used:
 * [  0, -1,  0 ]
 * [ -1,  5, -1 ]
 * [  0, -1,  0 ]
 * 
 * Strength determines the blending ratio between the sharpened output and original output.
 */
function applyConvolutionSharpen(
  src: ImageData,
  dest: ImageData,
  strength: number
): ImageData {
  const width = src.width;
  const height = src.height;
  const srcPixels = src.data;
  const destPixels = dest.data;

  // Normalize strength between 0.0 and 0.8 to prevent excessive pixel clipping
  const mix = (strength / 100) * 0.8;

  // Kernels
  const k = [
     0, -1,  0,
    -1,  5, -1,
     0, -1,  0
  ];

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;

      let r = 0, g = 0, b = 0;

      // 3x3 convolution
      for (let ky = -1; ky <= 1; ky++) {
        const rowOffset = (y + ky) * width * 4;
        for (let kx = -1; kx <= 1; kx++) {
          const pixelOffset = rowOffset + (x + kx) * 4;
          const kernelValue = k[(ky + 1) * 3 + (kx + 1)];

          r += srcPixels[pixelOffset] * kernelValue;
          g += srcPixels[pixelOffset + 1] * kernelValue;
          b += srcPixels[pixelOffset + 2] * kernelValue;
        }
      }

      // Clamp values and blend with original pixel
      const origR = srcPixels[idx];
      const origG = srcPixels[idx + 1];
      const origB = srcPixels[idx + 2];

      const sharpR = Math.min(Math.max(r, 0), 255);
      const sharpG = Math.min(Math.max(g, 0), 255);
      const sharpB = Math.min(Math.max(b, 0), 255);

      destPixels[idx] = origR + (sharpR - origR) * mix;
      destPixels[idx + 1] = origG + (sharpG - origG) * mix;
      destPixels[idx + 2] = origB + (sharpB - origB) * mix;
      destPixels[idx + 3] = srcPixels[idx + 3];
    }
  }

  return dest;
}

/**
 * Adjusts brightness, contrast, saturation & performs auto dynamic range color stretch
 */
function applyColorAdjustments(
  src: ImageData,
  dest: ImageData,
  brightness: number, // -100 to 100
  contrast: number, // -100 to 100
  saturation: number, // -100 to 100
  autoColor: boolean
): ImageData {
  const width = src.width;
  const height = src.height;
  const srcPixels = src.data;
  const destPixels = dest.data;

  // Pre-calculate factor coefficients
  const bFactor = brightness * 2.55; // translate to -255...255 scale
  const cFactor = (contrast + 100) / 100; // translate to multiplier 0...2
  const sFactor = (saturation + 100) / 100; // translate to multiplier 0...2

  // Auto-Color dynamic range stretching calculations
  let minR = 255, maxR = 0;
  let minG = 255, maxG = 0;
  let minB = 255, maxB = 0;

  if (autoColor) {
    // Find absolute black/white levels (omitting extreme outliners for better look)
    // We sample 10% of pixels uniformly to run quick analysis
    const samplingRate = Math.max(1, Math.floor((width * height) / 8000));
    for (let i = 0; i < srcPixels.length; i += 4 * samplingRate) {
      const r = srcPixels[i];
      const g = srcPixels[i + 1];
      const b = srcPixels[i + 2];
      
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (g < minG) minG = g;
      if (g > maxG) maxG = g;
      if (b < minB) minB = b;
      if (b > maxB) maxB = b;
    }

    // Safety checks for uniform images
    if (maxR === minR) { minR = 0; maxR = 255; }
    if (maxG === minG) { minG = 0; maxG = 255; }
    if (maxB === minB) { minB = 0; maxB = 255; }
  }

  for (let i = 0; i < srcPixels.length; i += 4) {
    let r = srcPixels[i];
    let g = srcPixels[i + 1];
    let b = srcPixels[i + 2];
    const a = srcPixels[i + 3];

    // 1. Auto-Color stretch
    if (autoColor) {
      r = ((r - minR) / (maxR - minR)) * 255;
      g = ((g - minG) / (maxG - minG)) * 255;
      b = ((b - minB) / (maxB - minB)) * 255;
    }

    // 2. Brightness correction
    r += bFactor;
    g += bFactor;
    b += bFactor;

    // 3. Contrast adjustment
    // Contrast formula: ((pixelValue - 128) * factor) + 128
    r = (r - 128) * cFactor + 128;
    g = (g - 128) * cFactor + 128;
    b = (b - 128) * cFactor + 128;

    // 4. Saturation adjustment
    // Formula: find grey channel using luma coefficients, adjust color dispersion
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    r = gray + (r - gray) * sFactor;
    g = gray + (g - gray) * sFactor;
    b = gray + (b - gray) * sFactor;

    // Direct Clamping
    destPixels[i] = Math.min(Math.max(r, 0), 255);
    destPixels[i + 1] = Math.min(Math.max(g, 0), 255);
    destPixels[i + 2] = Math.min(Math.max(b, 0), 255);
    destPixels[i + 3] = a;
  }

  return dest;
}

/**
 * Draws a clean, subtle watermarked text at the bottom right corner
 */
function drawWatermark(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const text = 'ENHANCED BY FREE AI';
  const padding = Math.max(12, Math.floor(width * 0.02));
  const fontSize = Math.max(10, Math.min(22, Math.floor(width * 0.02)));

  ctx.save();
  ctx.font = `600 ${fontSize}px sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';

  // Draw semi-translucent backdrop banner for maximum readability
  const textWidth = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(10, 10, 10, 0.45)';
  ctx.fillRect(
    width - textWidth - padding * 2,
    height - fontSize - padding * 1.5,
    textWidth + padding * 3,
    fontSize + padding * 2
  );

  // Draw glowing text shadows for high contrast
  ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
  ctx.shadowBlur = 4;
  ctx.shadowOffsetX = 1;
  ctx.shadowOffsetY = 1;

  // Soft cyan holographic glow
  ctx.fillStyle = 'rgba(141, 194, 255, 0.9)';
  ctx.fillText(text, width - padding, height - padding);
  ctx.restore();
}
