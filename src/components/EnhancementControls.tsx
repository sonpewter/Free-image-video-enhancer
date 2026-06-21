import React from 'react';
import { EnhancementSettings, UpscaleFactor } from '../types';
import { 
  Sparkles, RotateCcw, Sliders, Type, SlidersHorizontal, Maximize2, Zap, Palette, Sun, Shield
} from 'lucide-react';
import { motion } from 'motion/react';

interface EnhancementControlsProps {
  settings: EnhancementSettings;
  onChange: (newSettings: EnhancementSettings) => void;
  onEnhance: () => void;
  isProcessing: boolean;
  onReset: () => void;
}

export default function EnhancementControls({
  settings,
  onChange,
  onEnhance,
  isProcessing,
  onReset
}: EnhancementControlsProps) {

  const updateField = <K extends keyof EnhancementSettings>(key: K, value: EnhancementSettings[K]) => {
    onChange({
      ...settings,
      [key]: value
    });
  };

  const applyMagicPreset = () => {
    onChange({
      upscale: 2,
      sharpen: 40,
      denoise: 35,
      contrast: 15,
      brightness: 5,
      saturation: 15,
      autoColor: true,
      watermark: false
    });
  };

  const hasChanges = 
    settings.upscale !== 1 || 
    settings.sharpen !== 0 || 
    settings.denoise !== 0 || 
    settings.contrast !== 0 || 
    settings.brightness !== 0 || 
    settings.saturation !== 0 || 
    settings.autoColor || 
    settings.watermark;

  return (
    <div id="controls-panel" className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 h-full flex flex-col justify-between shadow-xl">
      <div className="space-y-6">
        {/* Panel Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-sans font-semibold text-gray-200 tracking-wider uppercase">
              Parameters
            </h3>
          </div>
          {hasChanges && (
            <button
              onClick={onReset}
              className="text-[11px] font-mono font-medium text-gray-500 hover:text-cyan-400 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset All
            </button>
          )}
        </div>

        {/* 1-Click Preset */}
        <button
          onClick={applyMagicPreset}
          className="w-full py-2.5 px-4 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-cyan-500/30 text-cyan-300 hover:text-cyan-200 transition-all rounded-xl text-xs font-semibold flex items-center justify-center gap-2 group cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 text-cyan-400 group-hover:scale-110 transition-transform" />
          1-Click Magic AI Enhance
        </button>

        {/* Resolution Upscaling */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-gray-500" />
              Upscale Resolution
            </label>
            <span className="text-[10px] font-mono text-gray-400 bg-black/40 px-1.5 py-0.5 border border-white/5 rounded">
              {settings.upscale === 1 ? '100% (No scale)' : `${settings.upscale}x Super-Res`}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {([1, 2, 4] as UpscaleFactor[]).map((factor) => (
              <button
                key={factor}
                onClick={() => updateField('upscale', factor)}
                className={`py-2 text-xs font-mono font-semibold rounded-lg border transition-all cursor-pointer ${
                  settings.upscale === factor
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-400 text-white font-bold shadow-lg shadow-cyan-500/20'
                    : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white'
                }`}
              >
                {factor}x
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 my-4" />

        {/* Sharpen Details */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              Sharpen & Reconstruct
            </label>
            <span className="text-xs font-mono text-cyan-400">{settings.sharpen}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.sharpen}
            onChange={(e) => updateField('sharpen', Number(e.target.value))}
            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-cyan-400"
          />
          <p className="text-[10px] text-gray-500 leading-none">
            Enhance lens crispness and pixel contours.
          </p>
        </div>

        {/* Denoise Filter */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-gray-300 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-cyan-400" />
              Noise / Grain Reduction
            </label>
            <span className="text-xs font-mono text-cyan-400">{settings.denoise}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={settings.denoise}
            onChange={(e) => updateField('denoise', Number(e.target.value))}
            className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-cyan-400"
          />
          <p className="text-[10px] text-gray-500 leading-none">
            Smooth out ISO grain keeping organic boundaries.
          </p>
        </div>

        <div className="border-t border-white/10 my-4" />

        {/* Lighting adjustments */}
        <div className="space-y-4">
          <h4 className="text-[10px] font-mono tracking-widest text-gray-500 uppercase">
            Light & Color Sliders
          </h4>

          {/* Contrast */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs text-gray-400 flex items-center gap-1.5">
                <Sun className="w-3 h-3 text-gray-500" />
                Contrast
              </label>
              <span className="text-xs font-mono text-gray-400">
                {settings.contrast > 0 ? `+${settings.contrast}` : settings.contrast}%
              </span>
            </div>
            <input
              type="range"
              min="-50"
              max="50"
              value={settings.contrast}
              onChange={(e) => updateField('contrast', Number(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-gray-400"
            />
          </div>

          {/* Brightness */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs text-gray-400 flex items-center gap-1.5">
                <Sun className="w-3 h-3 text-gray-500" />
                Brightness
              </label>
              <span className="text-xs font-mono text-gray-400">
                {settings.brightness > 0 ? `+${settings.brightness}` : settings.brightness}%
              </span>
            </div>
            <input
              type="range"
              min="-50"
              max="50"
              value={settings.brightness}
              onChange={(e) => updateField('brightness', Number(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-gray-400"
            />
          </div>

          {/* Saturation */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs text-gray-400 flex items-center gap-1.5">
                <Palette className="w-3 h-3 text-gray-500" />
                Saturate & Vibrance
              </label>
              <span className="text-xs font-mono text-gray-400">
                {settings.saturation > 0 ? `+${settings.saturation}` : settings.saturation}%
              </span>
            </div>
            <input
              type="range"
              min="-50"
              max="50"
              value={settings.saturation}
              onChange={(e) => updateField('saturation', Number(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-gray-400"
            />
          </div>
        </div>

        <div className="border-t border-white/10 my-4" />

        {/* Toggles (AutoColor & Watermark) */}
        <div className="space-y-3">
          <label className="flex items-center justify-between p-2 rounded-xl hover:bg-white/10 transition-colors cursor-pointer">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-gray-300 block">Auto Color Correct</span>
              <span className="text-[10px] text-gray-500 block">Dynamic Range Stretch</span>
            </div>
            <input
              type="checkbox"
              checked={settings.autoColor}
              onChange={(e) => updateField('autoColor', e.target.checked)}
              className="w-4 h-4 rounded border-white/20 text-cyan-500 focus:ring-cyan-500 accent-cyan-400"
            />
          </label>

          <label className="flex items-center justify-between p-2 rounded-xl hover:bg-white/10 transition-colors cursor-pointer">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-gray-300 block">Watermark Text</span>
              <span className="text-[10px] text-gray-500 block">Engrave ENHANCED BY FREE AI</span>
            </div>
            <input
              type="checkbox"
              checked={settings.watermark}
              onChange={(e) => updateField('watermark', e.target.checked)}
              className="w-4 h-4 rounded border-white/20 text-cyan-500 focus:ring-cyan-500 accent-cyan-400"
            />
          </label>
        </div>
      </div>

      {/* Primary Enhance Buttons */}
      <div className="pt-6 border-t border-white/10 mt-6 select-none">
        <button
          onClick={onEnhance}
          disabled={isProcessing}
          className="w-full py-3 px-6 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 disabled:from-cyan-900 disabled:to-blue-950 disabled:text-gray-400 active:scale-[0.98] text-white font-bold rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer border border-cyan-400/20"
        >
          {isProcessing ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Processing Image...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 animate-pulse text-white" />
              Enhance Image Qualities
            </>
          )}
        </button>
      </div>
    </div>
  );
}
