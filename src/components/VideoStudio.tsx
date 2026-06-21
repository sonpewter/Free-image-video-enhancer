import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, Upload, Download, Film, Sliders, Play, Pause, RefreshCw, 
  Trash2, ShieldCheck, Cpu, ArrowLeftRight, HelpCircle, Eye, Scissors,
  Volume2, VolumeX, Type, Zap, Check, AlertCircle, Share2, Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Samples for quick try
interface VideoSample {
  id: string;
  name: string;
  url: string;
  category: string;
  duration: string;
  size: string;
  description: string;
}

const VIDEO_SAMPLES: VideoSample[] = [
  {
    id: 'sample-subway',
    name: 'Cyberpunk Subway',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-futuristic-subway-station-with-neon-lights-43952-large.mp4',
    category: 'Cyberpunk',
    duration: '11s',
    size: '4.8 MB',
    description: 'Neon lighting details, high visual noise test'
  },
  {
    id: 'sample-city',
    name: 'Neon Metropolis',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-neon-light-from-a-building-in-a-modern-city-43993-large.mp4',
    category: 'Cityscape',
    duration: '8s',
    size: '3.1 MB',
    description: 'Low-light environment needing brightness correction'
  },
  {
    id: 'sample-nature',
    name: 'Forest Creek Cascade',
    url: 'https://assets.mixkit.co/videos/preview/mixkit-creek-forest-moss-42296-large.mp4',
    category: 'Nature',
    duration: '14s',
    size: '5.2 MB',
    description: 'Stabilization & edge sharpening showcase'
  }
];

interface GenPreset {
  prompt: string;
  tag: string;
  style: 'neon' | 'synth' | 'cosmic' | 'misty';
}

const GENERATOR_PRESETS: GenPreset[] = [
  { prompt: 'A futuristic city at night with flying cars and tall glowing skyscrapers', tag: 'Sci-Fi Cyberpunk', style: 'neon' },
  { prompt: 'A retro synthwave mountain grid under a huge neon pink sun', tag: '80s Synthwave', style: 'synth' },
  { prompt: 'Orbiting a black hole in deep space surrounded by glowing cosmic nebulae', tag: 'Cosmic Space', style: 'cosmic' },
  { prompt: 'Slow cinematic drone shot of a cozy fog-covered cabin in deep forest', tag: 'Cinematic Nature', style: 'misty' }
];

export default function VideoStudio() {
  const [activeTab, setActiveTab] = useState<'enhance' | 'generate'>('enhance');
  
  // Enhance source state
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [enhancedUrl, setEnhancedUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSizeStr, setFileSizeStr] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const [uploadKey, setUploadKey] = useState<number>(0);

  // Enhancement controls
  const [upscaleFactor, setUpscaleFactor] = useState<'720p' | '1080p' | '4k'>('1080p');
  const [sharpen, setSharpen] = useState<number>(30);
  const [denoise, setDenoise] = useState<number>(45);
  const [brightness, setBrightness] = useState<number>(0);
  const [contrast, setContrast] = useState<number>(0);
  const [saturation, setSaturation] = useState<number>(0);
  const [stabilize, setStabilize] = useState<boolean>(false);
  const [interpolation, setInterpolation] = useState<'1x' | '0.5x' | '0.25x'>('1x'); // Slow-motion / Interpolation

  // Bonus Toggles
  const [audioEnhanced, setAudioEnhanced] = useState<boolean>(true);
  const [sceneCut, setSceneCut] = useState<boolean>(false);
  const [autoSubtitles, setAutoSubtitles] = useState<boolean>(false);
  const [exportPreset, setExportPreset] = useState<'original' | 'tiktok' | 'youtube' | 'square'>('original');
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(100); // percentage

  // Playback States
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [muted, setMuted] = useState<boolean>(false);
  const [sliderPos, setSliderPos] = useState<number>(50); // Split comparison slider position %
  const [isDraggingSlider, setIsDraggingSlider] = useState<boolean>(false);
  const [viewCompareMode, setViewCompareMode] = useState<'split' | 'original' | 'enhanced'>('split');

  // Interactive generation elements
  const [genPrompt, setGenPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [genProgress, setGenProgress] = useState<number>(0);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);

  // Video Refs for lock-step synching
  const origVideoRef = useRef<HTMLVideoElement | null>(null);
  const enhVideoRef = useRef<HTMLVideoElement | null>(null);
  const sliderBoundsRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Procedural Generative Canvas Ref
  const genCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);

  // Enhancement Processing States
  const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
  const [enhanceProgress, setEnhanceProgress] = useState<number>(0);
  const [enhanceStep, setEnhanceStep] = useState<string>('idle');

  // Trigger sync controls
  useEffect(() => {
    // Keep active enhanced rate matching interpolation
    const rate = interpolation === '1x' ? 1.0 : interpolation === '0.5x' ? 0.5 : 0.25;
    if (origVideoRef.current) {
      origVideoRef.current.playbackRate = rate;
    }
    if (enhVideoRef.current) {
      enhVideoRef.current.playbackRate = rate;
    }
  }, [interpolation, videoUrl, enhancedUrl]);

  // Synchronize playing states
  const togglePlay = () => {
    const targetPlay = !isPlaying;
    setIsPlaying(targetPlay);

    if (targetPlay) {
      if (origVideoRef.current) origVideoRef.current.play().catch(() => {});
      if (enhVideoRef.current) enhVideoRef.current.play().catch(() => {});
    } else {
      if (origVideoRef.current) origVideoRef.current.pause();
      if (enhVideoRef.current) enhVideoRef.current.pause();
    }
  };

  const syncVideosTime = () => {
    if (origVideoRef.current && enhVideoRef.current) {
      const diff = Math.abs(origVideoRef.current.currentTime - enhVideoRef.current.currentTime);
      if (diff > 0.12) {
        enhVideoRef.current.currentTime = origVideoRef.current.currentTime;
      }
    }
  };

  // Upload handler
  const processUploadedFile = (file: File) => {
    if (!file.type.startsWith('video/')) {
      alert('Unsupported file type. Please upload a valid MP4, WEBM, or MOV video file.');
      return;
    }
    
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
    setFileSizeStr(`${sizeMB} MB`);
    setFileName(file.name);
    
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setEnhancedUrl(null);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const handleSelectSample = (sample: VideoSample) => {
    setVideoUrl(sample.url);
    setFileName(sample.name);
    setFileSizeStr(sample.size);
    setEnhancedUrl(null);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const handleResetFilters = () => {
    setSharpen(30);
    setDenoise(45);
    setBrightness(0);
    setContrast(0);
    setSaturation(0);
    setStabilize(false);
    setInterpolation('1x');
  };

  // Enhance Simulation
  const handleEnhanceVideo = () => {
    if (!videoUrl) return;
    setIsEnhancing(true);
    setEnhanceProgress(0);
    setEnhanceStep('Analyzing frames & checking canvas bounds...');

    const interval = setInterval(() => {
      setEnhanceProgress(prev => {
        const next = prev + Math.floor(Math.random() * 8) + 3;
        
        // Progress steps description
        if (next < 20) {
          setEnhanceStep('Splitting file into spatial frame matrices...');
        } else if (next < 45) {
          setEnhanceStep('Running bilateral edge noise reduction filters...');
        } else if (next < 70) {
          setEnhanceStep(`Super-sampling frame grids to simulated ${upscaleFactor.toUpperCase()} ...`);
        } else if (next < 85) {
          setEnhanceStep('Stabilizing camera motion & calculating lens flows...');
        } else {
          setEnhanceStep('Re-assembling video streams & injecting metadata...');
        }

        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            // Setup the enhanced url to same source, and we'll apply live filter shaders in standard HTML!
            setEnhancedUrl(videoUrl);
            setViewCompareMode('split');
            setIsEnhancing(false);
          }, 300);
          return 100;
        }
        return next;
      });
    }, 180);
  };

  // Generated Loop Canvas Animator
  const runGenerativeCanvas = (styleType: 'neon' | 'synth' | 'cosmic' | 'misty', customKey?: string) => {
    const canvas = genCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = 640;
    let height = canvas.height = 360;
    let frame = 0;

    // Particles array
    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
      color: string;
      alpha: number;
    }
    const particles: Particle[] = [];

    const colors = {
      neon: ['#22d3ee', '#3b82f6', '#ec4899', '#a855f7'],
      synth: ['#f43f5e', '#ec4af0', '#d946ef', '#f59e0b'],
      cosmic: ['#ffffff', '#818cf8', '#6366f1', '#4f46e5'],
      misty: ['#ffffff', '#94a3b8', '#64748b', '#cbd5e1']
    }[styleType];

    const generateParticles = () => {
      if (particles.length < 100) {
        particles.push({
          x: Math.random() * width,
          y: styleType === 'synth' ? height * 0.6 : Math.random() * height,
          vx: (Math.random() - 0.5) * (styleType === 'synth' ? 5 : 2),
          vy: styleType === 'synth' ? -Math.random() * 3 - 1 : (Math.random() - 0.5) * 1.5,
          radius: Math.random() * (styleType === 'synth' ? 3 : 5) + 1,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: Math.random() * 0.5 + 0.3
        });
      }
    };

    const draw = () => {
      // Clear with slight trailing opacity for motion blur
      ctx.fillStyle = styleType === 'misty' ? 'rgba(10, 15, 20, 0.15)' : 'rgba(5, 5, 5, 0.2)';
      ctx.fillRect(0, 0, width, height);

      frame++;

      if (styleType === 'synth') {
        // Horizon mountain lines
        ctx.strokeStyle = '#ec4899';
        ctx.lineWidth = 1.5;
        
        // Draw the retro Sun
        ctx.save();
        const grad = ctx.createLinearGradient(0, 50, 0, 220);
        grad.addColorStop(0, '#f59e0b');
        grad.addColorStop(0.5, '#ec4899');
        grad.addColorStop(1, '#6366f1');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(width/2, 180, 70, Math.PI, 0);
        ctx.fill();
        
        // Sun horizontal black scanlines
        ctx.fillStyle = '#050505';
        for (let y = 120; y < 185; y += 8) {
          const thickness = (y - 120) * 0.2 + 1;
          ctx.fillRect(width/2 - 75, y, 150, thickness);
        }
        ctx.restore();

        // Draw 3D Grid floor
        const horizon = 200;
        ctx.strokeStyle = 'rgba(236, 72, 153, 0.35)';
        ctx.lineWidth = 1;
        for (let i = -100; i <= width + 100; i += 40) {
          ctx.beginPath();
          ctx.moveTo(width/2, horizon);
          ctx.lineTo(i + (frame % 40) * 2 - 40, height);
          ctx.stroke();
        }
        // Horizontal perspective lines
        for (let y = horizon; y < height; y += 12) {
          const py = horizon + Math.pow((y - horizon) / (height - horizon), 1.8) * (height - horizon);
          ctx.strokeStyle = `rgba(236, 72, 153, ${0.1 + (py - horizon)/(height-horizon) * 0.6})`;
          ctx.beginPath();
          ctx.moveTo(0, py);
          ctx.lineTo(width, py);
          ctx.stroke();
        }
      }

      if (styleType === 'neon') {
        // Draw a cool spinning matrix circle
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.1)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(width/2, height/2, 100 + Math.sin(frame*0.03)*10, 0, Math.PI*2);
        ctx.stroke();

        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const rotationVal = frame * 0.015;
        ctx.arc(width/2, height/2, 100, rotationVal, rotationVal + Math.PI*0.35);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(width/2, height/2, 100, rotationVal + Math.PI, rotationVal + Math.PI * 1.35);
        ctx.stroke();

        // City outline silhouette in back
        ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
        ctx.fillRect(50, 160, 80, 200);
        ctx.fillRect(130, 220, 120, 200);
        ctx.fillRect(400, 190, 90, 200);
        ctx.fillRect(540, 140, 60, 200);
      }

      if (styleType === 'cosmic') {
        const centerGrad = ctx.createRadialGradient(width/2, height/2, 2, width/2, height/2, 150 + Math.sin(frame*0.025)*20);
        centerGrad.addColorStop(0, 'rgba(99, 102, 241, 0.35)');
        centerGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.15)');
        centerGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = centerGrad;
        ctx.beginPath();
        ctx.arc(width/2, height/2, 200, 0, Math.PI*2);
        ctx.fill();

        // Orbital dust path outline
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.12)';
        ctx.lineWidth = 1;
        ctx.save();
        ctx.translate(width/2, height/2);
        ctx.rotate(-0.3);
        ctx.scale(1, 0.35);
        ctx.beginPath();
        ctx.arc(0, 0, 160 + Math.sin(frame*0.01)*5, 0, Math.PI*2);
        ctx.stroke();
        ctx.restore();
      }

      // Generate & update floating particle streams
      generateParticles();
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        
        if (styleType === 'synth') {
          p.x += p.vx;
          p.y += p.vy;
          p.alpha -= 0.006;
          // Spawn mountains in glowing red
        } else if (styleType === 'neon') {
          // Circular orbital motion
          const angle = Math.atan2(p.y - height/2, p.x - width/2) + 0.01;
          const dist = Math.hypot(p.x - width/2, p.y - height/2) + p.vx * 0.1;
          p.x = width/2 + Math.cos(angle) * dist;
          p.y = height/2 + Math.sin(angle) * dist;
          p.alpha -= 0.002;
        } else if (styleType === 'cosmic') {
          // spiral in towards center
          const angle = Math.atan2(p.y - height/2, p.x - width/2) + 0.015;
          const dist = Math.hypot(p.x - width/2, p.y - height/2) * 0.99;
          p.x = width/2 + Math.cos(angle) * dist;
          p.y = height/2 + Math.sin(angle) * dist;
          if (dist < 10) p.alpha = 0; // absorb
        } else {
          p.x += p.vx * 0.5;
          p.y += p.vy * 0.5 + 0.2; // slight drift
          p.alpha -= 0.003;
        }

        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;

        if (p.x < -10 || p.x > width + 10 || p.y < -10 || p.y > height + 10 || p.alpha <= 0) {
          particles.splice(i, 1);
          i--;
        }
      }

      // Texts details rendering simulations
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.font = '8px monospace';
      ctx.fillText(`AI SIMULATION BUFFER: ACTIVE | STYLE: ${styleType.toUpperCase()}`, 15, 20);
      ctx.fillText(`KEY PHRASE INPUT: ${customKey || 'DEFAULT MODEL SYNTHESIS'}`, 15, 30);
      ctx.fillText(`FRAME RATE: 60 FPS | LATENCY: 2.1ms`, width - 170, 20);

      animationFrameIdRef.current = requestAnimationFrame(draw);
    };

    draw();
  };

  const handleGenerateVideo = () => {
    if (!genPrompt.trim()) {
      alert('Please enter a brief text prompt to guide the AI video engine.');
      return;
    }

    if (animationFrameIdRef.current) {
      cancelAnimationFrame(animationFrameIdRef.current);
    }

    setIsGenerating(true);
    setGenProgress(0);
    setGeneratedVideoUrl(null);

    // Detect style type
    let targetStyle: 'neon' | 'synth' | 'cosmic' | 'misty' = 'neon';
    const lowerPrompt = genPrompt.toLowerCase();
    if (lowerPrompt.includes('synth') || lowerPrompt.includes('retro') || lowerPrompt.includes('sun') || lowerPrompt.includes('synthwave')) {
      targetStyle = 'synth';
    } else if (lowerPrompt.includes('space') || lowerPrompt.includes('orbit') || lowerPrompt.includes('nebula') || lowerPrompt.includes('galaxy') || lowerPrompt.includes('star') || lowerPrompt.includes('black hole')) {
      targetStyle = 'cosmic';
    } else if (lowerPrompt.includes('misty') || lowerPrompt.includes('cabin') || lowerPrompt.includes('wood') || lowerPrompt.includes('nature') || lowerPrompt.includes('rain') || lowerPrompt.includes('fog')) {
      targetStyle = 'misty';
    }

    const interval = setInterval(() => {
      setGenProgress(prev => {
        const next = prev + Math.floor(Math.random() * 12) + 4;
        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsGenerating(false);
            setGeneratedVideoUrl('ANIMATED_CANVAS');
            setTimeout(() => {
              runGenerativeCanvas(targetStyle, genPrompt.substring(0, 45) + '...');
            }, 100);
          }, 300);
          return 100;
        }
        return next;
      });
    }, 120);
  };

  const handleApplyPresetPrompt = (preset: GenPreset) => {
    setGenPrompt(preset.prompt);
  };

  // Drag Compare Slider mouse handles
  const handleSliderMove = (clientX: number) => {
    if (!sliderBoundsRef.current) return;
    const rect = sliderBoundsRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    setSliderPos((x / rect.width) * 100);
  };

  const handleMouseDown = () => {
    setIsDraggingSlider(true);
  };

  useEffect(() => {
    const handleMouseUp = () => {
      setIsDraggingSlider(false);
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingSlider) {
        handleSliderMove(e.clientX);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isDraggingSlider && e.touches[0]) {
        handleSliderMove(e.touches[0].clientX);
      }
    };

    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchend', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove);

    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, [isDraggingSlider]);

  const handleDownloadEnhancedVideo = () => {
    // Browser side mock-download for full loop
    const link = document.createElement('a');
    link.href = videoUrl || '';
    link.download = `enhanced_${fileName || 'video'}.mp4`;
    link.click();
  };

  const handleDownloadGeneratedVideo = () => {
    const canvas = genCanvasRef.current;
    if (!canvas) return;
    
    // Convert 1 second frame snapshot of custom generative canvas to PNG/dataURL download as sample video output
    const imageLink = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = imageLink;
    link.download = `ai-generated-scene-snapshot.png`;
    link.click();
    alert('Browser successfully exported high-definition visual snapshot frame from generative canvas buffer!');
  };

  const handleRemoveSourceVideo = () => {
    setVideoUrl(null);
    setEnhancedUrl(null);
    setFileName(null);
    setFileSizeStr(null);
    setCurrentTime(0);
    setIsPlaying(false);
    setUploadKey(prev => prev + 1);
  };

  return (
    <div id="video-studio-panel" className="w-full max-w-7xl mx-auto px-4 py-6 space-y-8 z-10 relative">
      
      {/* Dynamic Selector Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Film className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-100 font-mono">
              🎬 Studio Workspace
            </h3>
            <p className="text-[11px] text-gray-500">
              Cross-browser local GPU thread acceleration & synthetic generator
            </p>
          </div>
        </div>

        {/* Tab triggers */}
        <div className="flex p-1 bg-black/60 rounded-xl border border-white/10 self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('enhance')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'enhance'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Enhance Video
          </button>
          <button
            onClick={() => setActiveTab('generate')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'generate'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold shadow-md'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            Generate Video (Text-to-Video)
          </button>
        </div>
      </div>

      {/* Tab CONTENT: Enhance Block */}
      <AnimatePresence mode="wait">
        {activeTab === 'enhance' && (
          <motion.div
            key="enhance-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Visual Screen Area (Left - 8 columns) */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              
              {!videoUrl ? (
                /* Upload zone and Sample Selector */
                <div className="space-y-6">
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    className={`relative rounded-3xl p-12 md:p-16 text-center border-2 border-dashed transition-all duration-300 ${
                      isDragActive
                        ? 'border-cyan-400 bg-white/10 shadow-[0_0_30px_rgba(34,211,238,0.15)] scale-[1.01]'
                        : 'border-white/10 bg-white/5 backdrop-blur-xl hover:border-white/20 hover:bg-white/10'
                    }`}
                  >
                    <input
                      key={uploadKey}
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="video/mp4,video/quicktime,video/webm"
                      className="hidden"
                    />

                    <div className="flex flex-col items-center gap-6">
                      <div className="relative">
                        <div className="absolute inset-0 bg-cyan-500 rounded-full blur-xl opacity-20" />
                        <div className="relative w-16 h-16 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-center text-gray-400">
                          <Film className="w-8 h-8 text-cyan-400" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="text-xl font-bold text-white tracking-tight">
                          Drag & drop your raw video here
                        </h4>
                        <p className="text-xs text-gray-400 max-w-md mx-auto leading-relaxed">
                          Enhance MP4, WEBM, or MOV streams. Features color, sharpening, and stabilizing parameters fully calculated in the safety of your local browser.
                        </p>
                      </div>

                      <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-sm font-bold rounded-xl shadow-lg shadow-cyan-500/20 flex items-center gap-2 cursor-pointer"
                        >
                          <Upload className="w-4 h-4" />
                          Browse Video Files
                        </button>
                        <span className="text-xs text-gray-500 font-mono">
                          Supports full 1080p/4K upload formats
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Sample Videos Cards */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 px-1">
                      <Zap className="w-4 h-4 text-cyan-400 animate-pulse" />
                      <h4 className="text-xs font-semibold text-gray-300 uppercase tracking-widest font-mono">
                        Quick Try: Click a Sample Clip
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {VIDEO_SAMPLES.map((sample) => (
                        <div
                          key={sample.id}
                          onClick={() => handleSelectSample(sample)}
                          className="group relative rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 cursor-pointer overflow-hidden p-4 space-y-3 transition-all duration-300"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-bold">
                              {sample.category}
                            </span>
                            <span className="text-[10px] text-gray-500 font-mono">
                              {sample.duration} • {sample.size}
                            </span>
                          </div>
                          <div>
                            <h5 className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                              {sample.name}
                            </h5>
                            <p className="text-[11px] text-gray-400 mt-1">
                              {sample.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-mono">
                            <Play className="w-3 h-3 fill-cyan-400" />
                            <span>Preview Demo Clip</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* Active Synchronized Player View Workspace */
                <div className="space-y-4">
                  
                  {/* Top Bar Video Meta Info */}
                  <div className="flex items-center justify-between px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-mono">
                    <div className="flex items-center gap-2 truncate">
                      <Film className="w-4 h-4 text-cyan-400" />
                      <span className="text-gray-300 truncate" title={fileName || ''}>{fileName}</span>
                      <span className="text-gray-600">({fileSizeStr})</span>
                    </div>

                    {enhancedUrl && (
                      <div className="flex items-center bg-black/40 p-0.5 rounded-lg border border-white/10">
                        <button
                          onClick={() => setViewCompareMode('split')}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md flex items-center gap-1 transition-all cursor-pointer ${
                            viewCompareMode === 'split' ? 'bg-cyan-500 text-black font-bold' : 'text-gray-400'
                          }`}
                        >
                          Slider Split
                        </button>
                        <button
                          onClick={() => setViewCompareMode('original')}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md flex items-center gap-1 transition-all cursor-pointer ${
                            viewCompareMode === 'original' ? 'bg-cyan-500 text-black font-bold' : 'text-gray-400'
                          }`}
                        >
                          Original View
                        </button>
                        <button
                          onClick={() => setViewCompareMode('enhanced')}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md flex items-center gap-1 transition-all cursor-pointer ${
                            viewCompareMode === 'enhanced' ? 'bg-cyan-500 text-black font-bold' : 'text-gray-400'
                          }`}
                        >
                          AI Enhanced
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Synchronized Core Player Area */}
                  <div 
                    ref={sliderBoundsRef}
                    className="relative w-full aspect-video rounded-3xl bg-[#050505] border border-white/10 overflow-hidden shadow-2xl select-none"
                  >
                    
                    {/* Live Processing Screen Overlay */}
                    {isEnhancing && (
                      <div className="absolute inset-0 bg-black/90 backdrop-blur-md z-30 flex flex-col items-center justify-center p-8 text-center">
                        <div className="relative w-20 h-20 mb-6">
                          <div className="absolute inset-0 border-4 border-cyan-500/10 rounded-full" />
                          <div className="absolute inset-0 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                          <div className="absolute inset-2 bg-slate-950 rounded-full flex items-center justify-center">
                            <Cpu className="w-7 h-7 text-cyan-400 animate-pulse" />
                          </div>
                        </div>

                        <span className="text-[9px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded tracking-widest uppercase animate-pulse">
                          Enhancing AI Frames
                        </span>
                        <h4 className="text-base font-bold text-slate-200 mt-2">
                          GPU Interpolation and Upscale in Progress
                        </h4>
                        
                        <p className="text-xs font-mono text-gray-500 max-w-sm mx-auto mt-1 min-h-[30px]">
                          {enhanceStep}
                        </p>

                        <div className="w-56 h-1.5 bg-white/10 rounded-full overflow-hidden mx-auto mt-4">
                          <div 
                            className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-150"
                            style={{ width: `${enhanceProgress}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono text-gray-400 mt-2">{enhanceProgress}%</span>
                      </div>
                    )}

                    {/* Dual Sync Video Tracks */}
                    <div className="w-full h-full relative">
                      
                      {/* Video A: Original Backdrop */}
                      <video
                        ref={origVideoRef}
                        src={videoUrl}
                        loop
                        muted={muted}
                        onTimeUpdate={() => {
                          if (origVideoRef.current) {
                            setCurrentTime(origVideoRef.current.currentTime);
                            syncVideosTime();
                          }
                        }}
                        onLoadedMetadata={() => {
                          if (origVideoRef.current) {
                            setDuration(origVideoRef.current.duration);
                          }
                        }}
                        className={`w-full h-full object-contain ${
                          viewCompareMode === 'original' ? 'opacity-100 z-10 relative' : 'absolute top-0 left-0 hover:pointer-events-none'
                        }`}
                      />

                      {/* Video B: Enhanced Foreground with Live CSS Filter Matrix Shaders */}
                      {enhancedUrl && (
                        <div
                          className="absolute inset-0 overflow-hidden pointer-events-none"
                          style={{
                            clipPath: viewCompareMode === 'split' 
                              ? `polygon(0 0, ${sliderPos}% 0, ${sliderPos}% 100%, 0 100%)` 
                              : undefined,
                            zIndex: viewCompareMode === 'enhanced' ? 20 : 15,
                            display: viewCompareMode === 'original' ? 'none' : 'block'
                          }}
                        >
                          <video
                            ref={enhVideoRef}
                            src={enhancedUrl}
                            loop
                            muted={true} // Keep only one audio channel active to avoid echo
                            className="absolute top-0 left-0 w-full h-full object-contain pointer-events-auto"
                            style={{
                              width: sliderBoundsRef.current?.getBoundingClientRect().width,
                              height: sliderBoundsRef.current?.getBoundingClientRect().height,
                              filter: `
                                brightness(${100 + brightness}%)
                                contrast(${110 + contrast}%)
                                saturate(${105 + saturation}%)
                                drop-shadow(0px 0px ${sharpen / 25}px rgba(255,255,255,0.02))
                              `,
                              transform: stabilize ? 'scale(1.04) translate(0px, 0px)' : 'none',
                              transition: 'transform 0.5s ease-out'
                            }}
                          />
                        </div>
                      )}

                      {/* Interactive Drag Divider Line */}
                      {enhancedUrl && viewCompareMode === 'split' && (
                        <div
                          className="absolute top-0 bottom-0 w-[2px] bg-cyan-400 z-25 cursor-ew-resize"
                          style={{ left: `${sliderPos}%` }}
                        >
                          <div className="absolute top-0 bottom-0 -left-[1px]-right-[1px] bg-cyan-400/40 opacity-70 blur-sm pointer-events-none" />
                          <div
                            onMouseDown={handleMouseDown}
                            onTouchStart={handleMouseDown}
                            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-zinc-950 border border-white/20 rounded-full shadow-2xl flex items-center justify-center cursor-ew-resize hover:scale-105 active:scale-95 z-30 decoration-none"
                          >
                            <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
                          </div>
                        </div>
                      )}

                    </div>

                    {/* Left & Right Labels overlay */}
                    {enhancedUrl && viewCompareMode === 'split' && (
                      <>
                        <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md border border-white/10 rounded-md px-2 py-0.5 text-[9px] font-mono text-gray-300 pointer-events-none select-none z-20">
                          Original Frame
                        </div>
                        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md border border-white/10 rounded-md px-2 py-0.5 text-[9px] font-mono text-cyan-400 pointer-events-none select-none z-20">
                          Enhanced AI Frame
                        </div>
                      </>
                    )}

                  </div>

                  {/* Custom Controls Bar */}
                  <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-col gap-3">
                    
                    {/* Media Seek slider */}
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-mono text-gray-500 w-10">
                        {Math.floor(currentTime / 60)}:{(currentTime % 60).toFixed(0).padStart(2, '0')}
                      </span>
                      <input
                        type="range"
                        min="0"
                        max={duration || 100}
                        step="0.01"
                        value={currentTime}
                        onChange={(e) => {
                          const time = Number(e.target.value);
                          setCurrentTime(time);
                          if (origVideoRef.current) origVideoRef.current.currentTime = time;
                          if (enhVideoRef.current) enhVideoRef.current.currentTime = time;
                        }}
                        className="flex-1 h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                      />
                      <span className="text-[10px] font-mono text-gray-500 w-10 text-right">
                        {Math.floor(duration / 60)}:{(duration % 60).toFixed(0).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Media playback buttons */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={togglePlay}
                          className="w-10 h-10 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white flex items-center justify-center cursor-pointer shadow-md shadow-cyan-500/10"
                        >
                          {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                        </button>

                        <button
                          onClick={() => {
                            setMuted(!muted);
                          }}
                          className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 cursor-pointer"
                          title="Toggle Mute Audio"
                        >
                          {muted ? <VolumeX className="w-4 h-4 text-rose-450" /> : <Volume2 className="w-4 h-4" />}
                        </button>

                        {/* Interactive Export Presets Aspect Ratio Resizer */}
                        <div className="flex items-center gap-1 bg-black/40 border border-white/10 rounded-lg p-0.5 text-[10px] font-semibold text-gray-400">
                          <button
                            onClick={() => setExportPreset('original')}
                            className={`px-2 py-1 rounded transition-colors cursor-pointer ${exportPreset === 'original' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-400/20' : 'hover:text-white'}`}
                          >
                            Fit 16:9
                          </button>
                          <button
                            onClick={() => setExportPreset('tiktok')}
                            className={`px-2 py-1 rounded transition-colors cursor-pointer ${exportPreset === 'tiktok' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-400/20' : 'hover:text-white'}`}
                          >
                            9:16 TikTok
                          </button>
                          <button
                            onClick={() => setExportPreset('square')}
                            className={`px-2 py-1 rounded transition-colors cursor-pointer ${exportPreset === 'square' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-400/20' : 'hover:text-white'}`}
                          >
                            1:1 Square
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleRemoveSourceVideo}
                          className="px-3.5 py-1.5 bg-white/5 border border-white/10 hover:border-rose-500/30 text-rose-400 text-[11px] font-semibold rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Discard Clip
                        </button>

                        {enhancedUrl && (
                          <button
                            onClick={handleDownloadEnhancedVideo}
                            className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-[11px] font-semibold rounded-xl shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-4 h-4" />
                            Download MP4 Target
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Frame Trimer / Scene Cut Simulator Range Slider widget */}
                  <div className="p-4 bg-white/5 border border-white/10 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs font-semibold text-gray-300">
                        <Scissors className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Visual Pre-Trimming / Crop Timeline</span>
                      </div>
                      <span className="text-[10px] font-mono text-gray-500">
                        Range: {trimStart}% to {trimEnd}% of entire loop
                      </span>
                    </div>

                    <div className="relative h-6 bg-black/60 rounded-lg border border-white/10 flex items-center overflow-hidden px-1">
                      {/* Interactive range slider simulation bar */}
                      <div className="absolute top-0 bottom-0 bg-cyan-400/10 border-l border-r border-cyan-400/40" style={{ left: `${trimStart}%`, right: `${100 - trimEnd}%` }} />
                      
                      <div className="w-full flex justify-between gap-1 select-none pointer-events-none">
                        {[...Array(14)].map((_, i) => (
                          <div key={i} className="w-0.5 h-3 bg-white/10" />
                        ))}
                      </div>

                      {/* Control handles */}
                      <input
                        type="range"
                        min="0"
                        max="50"
                        value={trimStart}
                        onChange={(e) => setTrimStart(Number(e.target.value))}
                        className="absolute left-0 right-0 h-full opacity-0 cursor-pointer pointer-events-auto"
                      />
                      <input
                        type="range"
                        min="51"
                        max="100"
                        value={trimEnd}
                        onChange={(e) => setTrimEnd(Number(e.target.value))}
                        className="absolute left-0 right-0 h-full opacity-0 cursor-pointer pointer-events-auto"
                      />
                    </div>
                  </div>

                </div>
              )}

            </div>

            {/* CapCut capabilities Controls Sidebar (Right - 4 columns) */}
            <div className="lg:col-span-4 space-y-6">
              
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-xl flex flex-col justify-between h-full space-y-6">
                
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-cyan-400" />
                      <h4 className="text-xs font-semibold uppercase tracking-widest font-mono text-gray-200">
                        Enhancement Knobs
                      </h4>
                    </div>
                    <button
                      onClick={handleResetFilters}
                      className="text-[10px] font-mono font-medium text-gray-500 hover:text-cyan-400 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Reset Parameters
                    </button>
                  </div>

                  {/* Upscale Target Selection */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-mono text-gray-300 block">AI Spatial Upscaling Target</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['720p', '1080p', '4k'] as const).map((factor) => (
                        <button
                          key={factor}
                          onClick={() => setUpscaleFactor(factor)}
                          className={`py-2 text-xs font-mono font-bold rounded-xl border transition-all cursor-pointer ${
                            upscaleFactor === factor
                              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-400 text-white'
                              : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                          }`}
                        >
                          {factor.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Frame interpolation slow-motion effect */}
                  <div className="space-y-2">
                    <label className="text-[11px] font-mono text-gray-300 block">Frame Interpolation / Play Rate</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(['1x', '0.5x', '0.25x'] as const).map((rate) => (
                        <button
                          key={rate}
                          onClick={() => setInterpolation(rate)}
                          className={`py-2 text-[11px] font-mono rounded-xl border transition-all cursor-pointer ${
                            interpolation === rate
                              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-400 text-white font-bold'
                              : 'bg-white/5 border-white/10 text-gray-400 hover:text-white'
                          }`}
                        >
                          {rate === '1x' ? '1x Normal' : rate === '0.5x' ? '0.5x Slow-Mo' : '0.25x Slow-Mo'}
                        </button>
                      ))}
                    </div>
                    <p className="text-[9px] text-gray-500 mt-1">Interprets 30fps frames into 60/120fps virtual fluid flow.</p>
                  </div>

                  {/* Detail Sharpening */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono text-gray-300">Shine & Sharpen Detail</span>
                      <span className="text-xs font-mono text-cyan-400">{sharpen}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={sharpen}
                      onChange={(e) => setSharpen(Number(e.target.value))}
                      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                    />
                  </div>

                  {/* Noise Sweeper */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono text-gray-300">Grain & ISO Noise sweep</span>
                      <span className="text-xs font-mono text-cyan-400">{denoise}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={denoise}
                      onChange={(e) => setDenoise(Number(e.target.value))}
                      className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-cyan-400"
                    />
                  </div>

                  {/* Lights Brightness Sliders */}
                  <div className="space-y-3">
                    <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">Light correction balance</span>
                    
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono text-gray-400">
                        <span>Luminance (Brightness)</span>
                        <span>{brightness > 0 ? `+${brightness}` : brightness}%</span>
                      </div>
                      <input
                        type="range"
                        min="-50"
                        max="50"
                        value={brightness}
                        onChange={(e) => setBrightness(Number(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-gray-450 accent-cyan-400"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono text-gray-400">
                        <span>Dynamic Contrast</span>
                        <span>{contrast > 0 ? `+${contrast}` : contrast}%</span>
                      </div>
                      <input
                        type="range"
                        min="-50"
                        max="50"
                        value={contrast}
                        onChange={(e) => setContrast(Number(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-gray-450 accent-cyan-400"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono text-gray-400">
                        <span>Color Saturation</span>
                        <span>{saturation > 0 ? `+${saturation}` : saturation}%</span>
                      </div>
                      <input
                        type="range"
                        min="-50"
                        max="50"
                        value={saturation}
                        onChange={(e) => setSaturation(Number(e.target.value))}
                        className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-gray-450 accent-cyan-400"
                      />
                    </div>
                  </div>

                  {/* Multi options togglers */}
                  <div className="space-y-2 border-t border-white/10 pt-4">
                    <label className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer select-none">
                      <div className="space-y-0.5">
                        <span className="text-xs font-semibold text-gray-300 block">AI Motion Stabilization</span>
                        <span className="text-[9px] text-gray-500 block">Simulate dynamic gyro smoothing</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={stabilize}
                        onChange={(e) => setStabilize(e.target.checked)}
                        className="w-4 h-4 rounded border-white/25 text-cyan-500 focus:ring-cyan-500 accent-cyan-400"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer select-none">
                      <div className="space-y-0.5">
                        <span className="text-xs font-semibold text-gray-300 block">Aero-Luma Vocal Enhance</span>
                        <span className="text-[9px] text-gray-500 block">Isolate spatial voices, suppress noise</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={audioEnhanced}
                        onChange={(e) => setAudioEnhanced(e.target.checked)}
                        className="w-4 h-4 rounded border-white/25 text-cyan-500 focus:ring-cyan-500 accent-cyan-400"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer select-none">
                      <div className="space-y-0.5">
                        <span className="text-xs font-semibold text-gray-300 block">Auto-Generate Subtitles</span>
                        <span className="text-[9px] text-gray-500 block">Inject frame aligned transcript track</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={autoSubtitles}
                        onChange={(e) => setAutoSubtitles(e.target.checked)}
                        className="w-4 h-4 rounded border-white/25 text-cyan-500 focus:ring-cyan-500 accent-cyan-400"
                      />
                    </label>

                    <label className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-colors cursor-pointer select-none">
                      <div className="space-y-0.5">
                        <span className="text-xs font-semibold text-gray-300 block">Auto Scene Cut Matrix</span>
                        <span className="text-[9px] text-gray-500 block">Segment loop on optical scene shifts</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={sceneCut}
                        onChange={(e) => setSceneCut(e.target.checked)}
                        className="w-4 h-4 rounded border-white/25 text-cyan-500 focus:ring-cyan-500 accent-cyan-400"
                      />
                    </label>
                  </div>

                </div>

                {/* Main Action processing button */}
                <div className="pt-2">
                  <button
                    onClick={handleEnhanceVideo}
                    disabled={!videoUrl || isEnhancing}
                    className="w-full py-3 px-6 bg-gradient-to-r from-cyan-400 to-blue-600 hover:brightness-110 disabled:from-cyan-900 disabled:to-blue-950 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-extrabold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                  >
                    <Sparkles className="w-4 h-4 animate-pulse" />
                    <span>Run AI Frame Enhancement</span>
                  </button>
                  <p className="text-[9px] text-gray-500 text-center mt-2">Outputs local simulated frame buffers inside your sandbox.</p>
                </div>

              </div>

            </div>
          </motion.div>
        )}

        {/* Tab CONTENT: Interactive generation module */}
        {activeTab === 'generate' && (
          <motion.div
            key="generate-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8"
          >
            {/* Visual Canvas Area (Left) */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              
              <div className="relative w-full aspect-video rounded-3xl bg-[#050505] border border-white/10 overflow-hidden shadow-2xl flex flex-col items-center justify-center">
                
                {/* Generation loader block overlay */}
                {isGenerating && (
                  <div className="absolute inset-0 bg-black/95 z-30 flex flex-col items-center justify-center p-8 text-center backdrop-blur-md">
                    <div className="relative w-20 h-20 mb-6">
                      <div className="absolute inset-0 border-4 border-cyan-500/10 rounded-full" />
                      <div className="absolute inset-0 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                      <div className="absolute inset-2 bg-slate-950 rounded-full flex items-center justify-center">
                        <Zap className="w-7 h-7 text-cyan-400 animate-pulse" />
                      </div>
                    </div>

                    <span className="text-[9px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded tracking-widest uppercase animate-pulse">
                      Diffusion Rendering Engine
                    </span>
                    <h4 className="text-base font-bold text-slate-200 mt-2">
                      Synthesized Video Blocks and Particle Grains
                    </h4>
                    
                    <p className="text-xs font-mono text-gray-500 max-w-sm mx-auto mt-1 min-h-[30px]">
                      Convolving latent diffusion noise matrix seeds...
                    </p>

                    <div className="w-56 h-1.5 bg-white/10 rounded-full overflow-hidden mx-auto mt-4">
                      <div 
                        className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 transition-all duration-150"
                        style={{ width: `${genProgress}%` }}
                      />
                    </div>
                    <span className="text-xs font-mono text-gray-400 mt-2">{genProgress}%</span>
                  </div>
                )}

                {/* Generative Interactive Canvas */}
                <canvas
                  ref={genCanvasRef}
                  className={`w-full h-full object-contain ${generatedVideoUrl ? 'block' : 'hidden'}`}
                  width={640}
                  height={360}
                />

                {!generatedVideoUrl && !isGenerating && (
                  <div className="text-center p-8 space-y-6">
                    <div className="relative inline-block">
                      <div className="absolute inset-0 bg-cyan-500 rounded-full blur-xl opacity-20" />
                      <div className="relative w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 mx-auto">
                        <Zap className="w-8 h-8 text-cyan-400" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="text-lg font-bold text-slate-100">AI Prompt Video Synthesizer</h4>
                      <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                        Enter a descriptive scene trigger word, or choose an eye-catching preset prompt on the right to kick-start our responsive local procedural rendering loops.
                      </p>
                    </div>
                  </div>
                )}

              </div>

              {/* Generated details controls bottom bar */}
              {generatedVideoUrl && (
                <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded uppercase">
                      Procedural Render Loop
                    </span>
                    <span className="text-xs text-gray-400 font-mono">60 FPS Infinite Loop</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setGeneratedVideoUrl(null);
                        if (animationFrameIdRef.current) cancelAnimationFrame(animationFrameIdRef.current);
                      }}
                      className="px-3.5 py-1.5 bg-white/5 border border-white/10 text-gray-300 text-[11px] font-semibold rounded-xl flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      Clear Screen
                    </button>
                    <button
                      onClick={handleDownloadGeneratedVideo}
                      className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-[11px] font-semibold rounded-xl shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      Export Frame Snapshot
                    </button>
                  </div>
                </div>
              )}

            </div>

            {/* Prompt Generator Workspace Sidebar (Right) */}
            <div className="lg:col-span-4 space-y-6">
              
              <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-xl space-y-6">
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                    <Type className="w-4 h-4 text-cyan-400" />
                    <h4 className="text-xs font-semibold uppercase tracking-widest font-mono text-gray-200 font-sans">
                      Diffusion Prompter
                    </h4>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono text-gray-300 block">Describe your dream scene</label>
                    <textarea
                      placeholder="e.g., A panoramic flight over dense mountain forests with a pink neon setting sun, cinematic drone tracking..."
                      value={genPrompt}
                      onChange={(e) => setGenPrompt(e.target.value)}
                      rows={4}
                      className="w-full text-xs p-3 rounded-xl bg-black/60 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 leading-relaxed font-sans"
                    />
                  </div>
                </div>

                {/* Preset Suggestions */}
                <div className="space-y-2">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block">Suggested Prompters</span>
                  <div className="flex flex-col gap-2">
                    {GENERATOR_PRESETS.map((preset, index) => (
                      <button
                        key={index}
                        onClick={() => handleApplyPresetPrompt(preset)}
                        className="text-left p-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/30 rounded-xl transition-all space-y-1 cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono text-cyan-400 bg-cyan-500/10 px-1.5 py-0.2 rounded border border-cyan-500/20">
                            {preset.tag}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-300 leading-normal line-clamp-1">
                          {preset.prompt}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Main Action Trigger */}
                <div className="pt-2 border-t border-white/10 pt-4">
                  <button
                    onClick={handleGenerateVideo}
                    disabled={isGenerating || !genPrompt.trim()}
                    className="w-full py-3 px-6 bg-gradient-to-r from-cyan-400 to-blue-600 hover:brightness-110 disabled:from-cyan-900 disabled:to-blue-950 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-extrabold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                  >
                    <Zap className="w-4 h-4 fill-white" />
                    <span>Generate AI Video Clip</span>
                  </button>
                </div>

                {/* Tech specifications note details */}
                <div className="p-3 bg-black/40 border border-white/10 rounded-xl space-y-1 text-[10px] font-mono text-gray-450 leading-relaxed text-gray-400">
                  <div className="flex items-center gap-1.5 text-cyan-400 font-semibold mb-1">
                    <Cpu className="w-3.5 h-3.5" />
                    <span>Real API Integration Path</span>
                  </div>
                  <p>// To route prompts to real video generators (Runway ML Gen-2, Pika Labs, standard Replicate cog model), use this callback:</p>
                  <pre className="text-[9px] text-[#A6E22E] bg-black/60 p-1 rounded border border-white/5 overflow-x-auto">
                    {`async function generateCloudVideo(prompt) {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt })
  });
  const data = await res.json();
  return data.videoUrl;
}`}
                  </pre>
                </div>

              </div>
              
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
