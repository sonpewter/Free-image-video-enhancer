import React, { useState } from 'react';
import { RealismSettings, RealismMode } from '../types';
import { 
  Sparkles, Camera, Sun, User, CloudLightning, HelpCircle, 
  ChevronDown, ChevronUp, Sliders, ShieldAlert, Eye, Film, Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RealismEngineControlsProps {
  settings: RealismSettings;
  onChange: (newSettings: RealismSettings) => void;
}

export default function RealismEngineControls({
  settings,
  onChange
}: RealismEngineControlsProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    facial: false,
    lighting: false,
    camera: false,
    environment: false
  });

  const toggleSection = (section: string) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const updateRealism = <K extends keyof RealismSettings>(key: K, value: RealismSettings[K]) => {
    onChange({
      ...settings,
      [key]: value
    });
  };

  const selectMode = (mode: RealismMode) => {
    let specificSliders = {};
    if (mode === 'photorealistic') {
      specificSliders = {
        facialEnhancement: true,
        skinTexture: true,
        pores: true,
        eyeReflections: true,
        preserveIdentity: true,
        lightingSimulation: true,
        lightingType: 'studio',
        cameraSimulation: false,
        environmentRealism: false
      };
    } else if (mode === 'ultra') {
      specificSliders = {
        facialEnhancement: true,
        skinTexture: true,
        pores: true,
        lightingSimulation: true,
        lightingType: 'sunlight',
        softShadows: true,
        dynamicRange: true,
        cameraSimulation: true,
        dslrEffects: true,
        lensSimulation: true,
        environmentRealism: true,
        materialTextures: true
      };
    } else if (mode === 'cinematic') {
      specificSliders = {
        facialEnhancement: true,
        eyeReflections: true,
        lightingSimulation: true,
        lightingType: 'golden_hour',
        reflections: true,
        cameraSimulation: true,
        dslrEffects: true,
        depthOfField: true,
        bokeh: 60,
        environmentRealism: true,
        weather: 'misty'
      };
    }

    onChange({
      ...settings,
      mode,
      ...specificSliders
    });
  };

  return (
    <div id="realism-controls-block" className="space-y-4 bg-cyan-950/20 rounded-xl p-4 border border-cyan-500/10">
      {/* Master Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-sans font-bold text-slate-100 flex items-center gap-1.5 uppercase tracking-wide">
              Realism AI Engine
              <span className="text-[9px] font-mono bg-cyan-400/10 text-cyan-300 border border-cyan-400/20 px-1 py-0.2 rounded-full font-bold">
                PRO ACTIVE
              </span>
            </h4>
            <p className="text-[10px] text-gray-500 font-sans">
              Dynamic physical & optical corrections
            </p>
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer select-none">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(e) => updateRealism('enabled', e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-white/10 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-gray-400 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500 peer-checked:after:bg-white" />
        </label>
      </div>

      <AnimatePresence>
        {settings.enabled && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-4 pt-2 border-t border-cyan-500/10 overflow-hidden"
          >
            {/* Realism presets modes row */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono tracking-wider font-extrabold text-cyan-400 uppercase">
                Render Target Blueprint
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['photorealistic', 'ultra', 'cinematic'] as RealismMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => selectMode(m)}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                      settings.mode === m
                        ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-cyan-400 text-cyan-300 font-extrabold shadow-sm'
                        : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {m === 'photorealistic' && 'Photoreal'}
                    {m === 'ultra' && 'Ultra'}
                    {m === 'cinematic' && 'Cinematic'}
                  </button>
                ))}
              </div>
            </div>

            {/* Realism Strength Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-300">Correction Strength</span>
                <span className="font-mono text-cyan-400 font-bold">{settings.strength}%</span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={settings.strength}
                onChange={(e) => updateRealism('strength', Number(e.target.value))}
                className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-ew-resize accent-cyan-400"
              />
            </div>

            <div className="border-t border-cyan-500/10 my-2" />

            {/* SECTION 1: FACIAL ENHANCEMENT */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => toggleSection('facial')}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 transition-colors text-xs font-semibold text-left cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-gray-300">
                  <User className="w-3.5 h-3.5 text-cyan-400" />
                  Facial Texture Enhancement
                </span>
                {openSections.facial ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
              </button>

              {openSections.facial && (
                <div className="p-2.5 bg-black/40 rounded-lg border border-white/5 space-y-2.5 text-[11px] text-gray-400">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span>Face Reconstruction Network</span>
                    <input
                      type="checkbox"
                      checked={settings.facialEnhancement}
                      onChange={(e) => updateRealism('facialEnhancement', e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-cyan-500/20 text-cyan-500 accent-cyan-400"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10 disabled:opacity-50">
                    <span>Sub-surface Epidermis Pores</span>
                    <input
                      type="checkbox"
                      disabled={!settings.facialEnhancement}
                      checked={settings.pores}
                      onChange={(e) => updateRealism('pores', e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-cyan-500/20 text-cyan-500 accent-cyan-400 disabled:opacity-50"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                    <span>Anatomical Eye Reflections</span>
                    <input
                      type="checkbox"
                      disabled={!settings.facialEnhancement}
                      checked={settings.eyeReflections}
                      onChange={(e) => updateRealism('eyeReflections', e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-cyan-500/20 text-cyan-500 accent-cyan-400"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                    <span>Natural Lip & Teeth Glint</span>
                    <input
                      type="checkbox"
                      disabled={!settings.facialEnhancement}
                      checked={settings.teethLips}
                      onChange={(e) => updateRealism('teethLips', e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-cyan-500/20 text-cyan-500 accent-cyan-400"
                    />
                  </label>
                  <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                    <span>Preserve Facial Geometry Identity</span>
                    <input
                      type="checkbox"
                      disabled={!settings.facialEnhancement}
                      checked={settings.preserveIdentity}
                      onChange={(e) => updateRealism('preserveIdentity', e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-cyan-500/20 text-cyan-500 accent-cyan-400"
                    />
                  </label>
                </div>
              )}
            </div>

            {/* SECTION 2: LIGHTING ENGINE */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => toggleSection('lighting')}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 transition-colors text-xs font-semibold text-left cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-gray-300">
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  Ray-Tracing Lighting Engine
                </span>
                {openSections.lighting ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
              </button>

              {openSections.lighting && (
                <div className="p-2.5 bg-black/40 rounded-lg border border-white/5 space-y-2.5 text-[11px] text-gray-400">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span>Lighting Simulation</span>
                    <input
                      type="checkbox"
                      checked={settings.lightingSimulation}
                      onChange={(e) => updateRealism('lightingSimulation', e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-cyan-500/20 text-cyan-400 accent-cyan-400"
                    />
                  </label>
                  
                  {settings.lightingSimulation && (
                    <>
                      <div className="flex items-center justify-between pl-2 border-l border-white/10">
                        <span>Solar Light Source Style</span>
                        <select
                          value={settings.lightingType}
                          onChange={(e) => updateRealism('lightingType', e.target.value as any)}
                          className="bg-black/60 border border-white/10 rounded px-1.5 py-0.5 text-[10px] text-white"
                        >
                          <option value="sunlight">Natural Sunlight</option>
                          <option value="golden_hour">Golden Hour</option>
                          <option value="studio">Studio Light Map</option>
                        </select>
                      </div>
                      <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                        <span>Soft Rayleigh Shadows Blur</span>
                        <input
                          type="checkbox"
                          checked={settings.softShadows}
                          onChange={(e) => updateRealism('softShadows', e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-cyan-400 accent-cyan-400"
                        />
                      </label>
                      <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                        <span>High-Gloss Specular Reflections</span>
                        <input
                          type="checkbox"
                          checked={settings.reflections}
                          onChange={(e) => updateRealism('reflections', e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-cyan-400 accent-cyan-400"
                        />
                      </label>
                      <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                        <span>HDR Dynamic Range balancing</span>
                        <input
                          type="checkbox"
                          checked={settings.dynamicRange}
                          onChange={(e) => updateRealism('dynamicRange', e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-cyan-400 accent-cyan-400"
                        />
                      </label>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* SECTION 3: CAMERA SIMULATION */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => toggleSection('camera')}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 transition-colors text-xs font-semibold text-left cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-gray-300">
                  <Camera className="w-3.5 h-3.5 text-emerald-400" />
                  DSLR Lens Camera Physics
                </span>
                {openSections.camera ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
              </button>

              {openSections.camera && (
                <div className="p-2.5 bg-black/40 rounded-lg border border-white/5 space-y-2.5 text-[11px] text-gray-400">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span>Camera Simulation</span>
                    <input
                      type="checkbox"
                      checked={settings.cameraSimulation}
                      onChange={(e) => updateRealism('cameraSimulation', e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-cyan-500/20 text-cyan-400 accent-cyan-400"
                    />
                  </label>

                  {settings.cameraSimulation && (
                    <>
                      <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                        <span>Dark Corner Vignette Shading</span>
                        <input
                          type="checkbox"
                          checked={settings.dslrEffects}
                          onChange={(e) => updateRealism('dslrEffects', e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-cyan-400 accent-cyan-400"
                        />
                      </label>
                      <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                        <span>Chromatic Lens Aberration</span>
                        <input
                          type="checkbox"
                          checked={settings.lensSimulation}
                          onChange={(e) => updateRealism('lensSimulation', e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-cyan-400 accent-cyan-400"
                        />
                      </label>
                      <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                        <span>Deep Depth of Field (DoF)</span>
                        <input
                          type="checkbox"
                          checked={settings.depthOfField}
                          onChange={(e) => updateRealism('depthOfField', e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-cyan-400 accent-cyan-400"
                        />
                      </label>
                      {settings.depthOfField && (
                        <div className="pl-4 space-y-1">
                          <div className="flex justify-between items-center text-[10px]">
                            <span>Bokeh Halo Glow</span>
                            <span>{settings.bokeh}%</span>
                          </div>
                          <input
                            type="range"
                            min="0"
                            max="100"
                            value={settings.bokeh}
                            onChange={(e) => updateRealism('bokeh', Number(e.target.value))}
                            className="w-full h-1 bg-white/10 rounded accent-emerald-400"
                          />
                        </div>
                      )}
                      <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                        <span>Ambient 1D Motion Blur Blur</span>
                        <input
                          type="checkbox"
                          checked={settings.motionBlur}
                          onChange={(e) => updateRealism('motionBlur', e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-cyan-400 accent-cyan-400"
                        />
                      </label>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* SECTION 4: ENVIRONMENT REALISM */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => toggleSection('environment')}
                className="w-full flex items-center justify-between p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 transition-colors text-xs font-semibold text-left cursor-pointer"
              >
                <span className="flex items-center gap-1.5 text-gray-300">
                  <CloudLightning className="w-3.5 h-3.5 text-purple-400" />
                  Atmosphere Environmental Physics
                </span>
                {openSections.environment ? <ChevronUp className="w-3.5 h-3.5 text-gray-400" /> : <ChevronDown className="w-3.5 h-3.5 text-gray-400" />}
              </button>

              {openSections.environment && (
                <div className="p-2.5 bg-black/40 rounded-lg border border-white/5 space-y-2.5 text-[11px] text-gray-400">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span>Scene Environment Filter</span>
                    <input
                      type="checkbox"
                      checked={settings.environmentRealism}
                      onChange={(e) => updateRealism('environmentRealism', e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-cyan-500/20 text-cyan-400 accent-cyan-400"
                    />
                  </label>

                  {settings.environmentRealism && (
                    <>
                      <div className="flex items-center justify-between pl-2 border-l border-white/10 font-sans">
                        <span>Active Weather Particle Shaders</span>
                        <select
                          value={settings.weather}
                          onChange={(e) => updateRealism('weather', e.target.value as any)}
                          className="bg-black/60 border border-white/10 rounded px-1.5 py-0.5 text-[10px] text-white"
                        >
                          <option value="none">No Particles</option>
                          <option value="rain">Physical Rain Streaks</option>
                          <option value="snow">Organic Slow Snow</option>
                          <option value="misty">Aerosol Ground Fog Mist</option>
                          <option value="sunny">Holographic Solar flare</option>
                        </select>
                      </div>
                      <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                        <span>Landscape organic textures correction</span>
                        <input
                          type="checkbox"
                          checked={settings.landscapes}
                          onChange={(e) => updateRealism('landscapes', e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-cyan-400 accent-cyan-400"
                        />
                      </label>
                      <label className="flex items-center justify-between cursor-pointer pl-2 border-l border-white/10">
                        <span>Diffuse Material PBR micro-grain</span>
                        <input
                          type="checkbox"
                          checked={settings.materialTextures}
                          onChange={(e) => updateRealism('materialTextures', e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-cyan-400 accent-cyan-400"
                        />
                      </label>
                    </>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
