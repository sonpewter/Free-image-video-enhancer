export type UpscaleFactor = 1 | 2 | 4;

export type RealismMode = 'photorealistic' | 'ultra' | 'cinematic';

export interface RealismSettings {
  enabled: boolean;
  mode: RealismMode;
  strength: number; // 0 - 100
  
  // Facial
  facialEnhancement: boolean;
  skinTexture: boolean;
  pores: boolean;
  eyeReflections: boolean;
  teethLips: boolean;
  hairStrands: boolean;
  preserveIdentity: boolean;

  // Lighting
  lightingSimulation: boolean;
  lightingType: 'sunlight' | 'golden_hour' | 'studio';
  softShadows: boolean;
  reflections: boolean;
  dynamicRange: boolean;

  // Camera
  cameraSimulation: boolean;
  dslrEffects: boolean;
  lensSimulation: boolean;
  depthOfField: boolean;
  bokeh: number; // 0-100
  motionBlur: boolean;

  // Environment
  environmentRealism: boolean;
  weather: 'none' | 'rain' | 'snow' | 'sunny' | 'misty';
  landscapes: boolean;
  materialTextures: boolean;
}

export interface VideoRealismSettings {
  enabled: boolean;
  movementNaturalness: boolean;
  facialExpressions: boolean;
  lipSync: boolean;
  naturalBlinking: boolean;
  bodyMotion: boolean;
  smoothTransitions: boolean;
  
  // Cinematic Quality
  cinematicLighting: boolean;
  cameraMovements: boolean;
  depthOfField: boolean;
  motionBlur: boolean;
  colorGrading: 'none' | 'teal_orange' | 'vintage' | 'noir' | 'warm_cinematic';

  // Character Consistency
  sameFace: boolean;
  preventDistortion: boolean;
  clothingConsistency: boolean;
  objectConsistency: boolean;
  stableBackgrounds: boolean;

  // Video Upscaling
  upscaleTarget: '720p' | '1080p' | '4k';
  noiseReduction: boolean;
  improveSharpness: boolean;
  stabilizeFootage: boolean;
}

export interface RealismAnalysis {
  score: number;
  unrealisticFaces: { x: number; y: number; r: number; issue: string; confidence: number }[];
  distortedHands: { x: number; y: number; r: number; issue: string; confidence: number }[];
  unnaturalLighting: { x: number; y: number; w: number; h: number; issue: string; confidence: number }[];
  unrealisticProportions: { issue: string; confidence: number }[];
  aiArtifacts: { x: number; y: number; r: number; issue: string; confidence: number }[];
  suggestions: string[];
}

export interface EnhancementSettings {
  upscale: UpscaleFactor;
  sharpen: number; // 0 - 100
  denoise: number; // 0 - 100
  contrast: number; // -100 to 100
  brightness: number; // -100 to 100
  saturation: number; // -100 to 100
  autoColor: boolean;
  watermark: boolean;
  realism?: RealismSettings;
}

export interface ImageHistoryItem {
  id: string;
  name: string;
  originalWidth: number;
  originalHeight: number;
  enhancedWidth: number;
  enhancedHeight: number;
  originalUrl: string; // dataUrl or temporary blob Url
  enhancedUrl: string; // dataUrl or temporary blob Url
  settings: EnhancementSettings;
  timestamp: number;
  fileSizeKB: number;
  realismScore?: number;
}

export type ProcessingStep = 
  | 'idle'
  | 'loading'
  | 'upscaling'
  | 'denoising'
  | 'sharpening'
  | 'adjusting_colors'
  | 'realism_facial'
  | 'realism_lighting'
  | 'realism_camera'
  | 'realism_environment'
  | 'compositing'
  | 'saving';
