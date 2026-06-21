import React, { useState } from 'react';
import { RealismAnalysis } from '../types';
import { analyzeRealism } from '../utils/realismEngine';
import { 
  Cpu, Flame, CheckCircle, AlertTriangle, ShieldCheck, 
  HelpCircle, Sparkles, RefreshCcw, Eye, Crosshair, ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SmartRealismAnalyzerProps {
  imageSrc: string;
  onAutoCorrect: (suggestions: string[]) => void;
  onHoverArtifact: (item: { x: number; y: number; r?: number; w?: number; h?: number; type: string } | null) => void;
}

export default function SmartRealismAnalyzerComponent({
  imageSrc,
  onAutoCorrect,
  onHoverArtifact
}: SmartRealismAnalyzerProps) {
  const [analysis, setAnalysis] = useState<RealismAnalysis | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanStep, setScanStep] = useState<string>('');
  const [scanProgress, setScanProgress] = useState<number>(0);

  const performAnalysis = async () => {
    setIsScanning(true);
    setAnalysis(null);
    setScanProgress(0);

    const steps = [
      { t: 'Locating facial geometry grids & sub-dermal maps...', p: 15 },
      { t: 'Sieving hands finger skeletons and anatomical joints...', p: 40 },
      { t: 'Interrogating sunlight shadow rays & lighting vector inconsistencies...', p: 65 },
      { t: 'Decoding localized AI latents and high-frequency noise grains...', p: 88 },
      { t: 'Compiling photographic feedback score report matrices...', p: 100 }
    ];

    for (const step of steps) {
      setScanStep(step.t);
      // increment progress smoothly
      let currentP = scanProgress;
      while (currentP < step.p) {
        currentP += Math.floor(Math.random() * 3) + 1;
        setScanProgress(Math.min(currentP, step.p));
        await new Promise((resolve) => setTimeout(resolve, 30));
      }
      await new Promise((resolve) => setTimeout(resolve, 150));
    }

    try {
      const result = await analyzeRealism(imageSrc);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsScanning(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-400 border-emerald-400/30 bg-emerald-500/5';
    if (score >= 65) return 'text-cyan-400 border-cyan-400/30 bg-cyan-500/5';
    return 'text-amber-400 border-amber-400/30 bg-amber-500/5';
  };

  return (
    <div id="smart-realism-analyzer-panel" className="bg-[#0b0c10] border border-white/10 rounded-2xl p-5 space-y-5 text-sans relative overflow-hidden">
      
      {/* Decorative pulse glow */}
      {isScanning && (
        <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-pulse" />
      )}

      {/* Panel header title */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-sans font-semibold text-slate-200 tracking-wider uppercase">
            Smart Realism Analyzer
          </h3>
        </div>
        
        {analysis && (
          <button
            onClick={performAnalysis}
            className="text-[10px] font-mono font-bold text-gray-500 hover:text-cyan-400 flex items-center gap-1 transition-colors bg-white/5 py-1 px-2 rounded-md border border-white/10 cursor-pointer"
          >
            <RefreshCcw className="w-3 h-3" />
            Re-Analyze
          </button>
        )}
      </div>

      {/* INITIAL PROMPT SCREEN */}
      {!analysis && !isScanning && (
        <div className="py-6 text-center space-y-4">
          <div className="relative inline-block">
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400 to-blue-600 rounded-full blur-lg opacity-25" />
            <div className="relative w-12 h-12 rounded-xl bg-cyan-950/40 border border-cyan-500/35 flex items-center justify-center text-cyan-400 mx-auto">
              <Crosshair className="w-5 h-5 animate-pulse" />
            </div>
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h4 className="text-xs font-bold text-slate-200">Optical Integrity Scan</h4>
            <p className="text-[11px] text-gray-500 leading-relaxed font-sans">
              Interrogate your image pixels for hand distortion flaws, flat synthetic faces, and physical lighting mismatches.
            </p>
          </div>
          <button
            onClick={performAnalysis}
            className="px-5 py-2 text-xs bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-bold rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 mx-auto border border-cyan-400/20"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Initialize Realism Audit
          </button>
        </div>
      )}

      {/* SCANNING ACTIVE SCREEN */}
      {isScanning && (
        <div className="py-8 text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 border-2 border-cyan-500/10 rounded-full" />
            <div className="absolute inset-0 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <div className="absolute inset-2 bg-slate-950 rounded-full flex items-center justify-center">
              <Cpu className="w-6 h-6 text-cyan-400 animate-pulse" />
            </div>
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <div className="flex items-center justify-center gap-1.5">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-bold tracking-widest uppercase animate-pulse">
                Auditing Pixels
              </span>
              <span className="text-xs font-mono text-cyan-400 font-bold">{scanProgress}%</span>
            </div>
            <h4 className="text-xs font-bold text-slate-300 transition-all font-mono min-h-[16px]">
              {scanStep}
            </h4>
          </div>
          <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden mx-auto">
            <motion.div
              className="h-full bg-cyan-400"
              initial={{ width: 0 }}
              animate={{ width: `${scanProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* COMPLETED REPORT DASHBOARD */}
      {analysis && !isScanning && (
        <div className="space-y-4 text-sans">
          
          {/* Realism Score Radial / Metric */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center p-3.5 rounded-xl bg-white/5 border border-white/5">
            <div className="sm:col-span-5 flex flex-col items-center sm:items-start text-center sm:text-left">
              <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block mb-1">
                Realism Metric
              </span>
              <div className={`px-4 py-2 rounded-xl border text-xl font-black font-mono flex items-center gap-2 ${getScoreColor(analysis.score)}`}>
                <span>{analysis.score}</span>
                <span className="text-xs text-gray-500">/ 100</span>
              </div>
            </div>

            <div className="sm:col-span-1 border-t sm:border-t-0 sm:border-l border-white/10 h-full py-2 sm:py-0" />

            <div className="sm:col-span-6 text-center sm:text-left">
              <h4 className="text-xs font-bold text-neutral-200">
                {analysis.score >= 82 ? 'Photographic Grade' : analysis.score >= 65 ? 'Digital Rendition' : 'Synthetic Manifest'}
              </h4>
              <p className="text-[10px] text-gray-400 leading-snug mt-1 font-sans">
                {analysis.score >= 82 
                  ? 'Excellent texture density. Human features display highly organic skin pore scattering and coherent shadows.' 
                  : analysis.score >= 65 
                    ? 'Acceptable structure, but displays mild visual flatness. Procedural camera depth filters are recommended.' 
                    : 'Visible AI artifacts present. Distorted joints or synthetic structures require ray-tracing overlays.'
                }
              </p>
            </div>
          </div>

          {/* Anomaly Highlight Coordinates Folders */}
          <div className="space-y-2">
            <span className="text-[10px] font-sans font-extrabold text-cyan-400 tracking-wider uppercase block">
              Spotlight Anomaly Markers
            </span>

            <div className="space-y-1 max-h-[140px] overflow-y-auto pr-1 text-[11px] font-sans scrollbar-thin">
              {/* Faces report */}
              {analysis.unrealisticFaces.map((f, i) => (
                <div
                  key={`face-${i}`}
                  onMouseEnter={() => onHoverArtifact({ x: f.x, y: f.y, r: f.r, type: 'Face Distortion' })}
                  onMouseLeave={() => onHoverArtifact(null)}
                  className="flex items-start justify-between p-2 rounded-lg bg-red-950/10 hover:bg-red-950/25 border border-red-900/10 hover:border-red-500/20 transition-all cursor-crosshair group"
                >
                  <div className="space-y-0.5">
                    <span className="font-semibold text-red-300 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-450 text-red-400 shrink-0" />
                      Synthetic Epidermis
                    </span>
                    <span className="text-gray-400 block leading-tight">{f.issue}</span>
                  </div>
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-red-500/10 text-red-300 uppercase shrink-0">
                    Loc: {f.x},{f.y}
                  </span>
                </div>
              ))}

              {/* Hands report */}
              {analysis.distortedHands.map((h, i) => (
                <div
                  key={`hand-${i}`}
                  onMouseEnter={() => onHoverArtifact({ x: h.x, y: h.y, r: h.r, type: 'Hand Artifact' })}
                  onMouseLeave={() => onHoverArtifact(null)}
                  className="flex items-start justify-between p-2 rounded-lg bg-orange-950/10 hover:bg-orange-950/25 border border-orange-900/10 hover:border-orange-500/20 transition-all cursor-crosshair group"
                >
                  <div className="space-y-0.5">
                    <span className="font-semibold text-orange-300 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      Anatomical joint drift
                    </span>
                    <span className="text-gray-400 block leading-tight">{h.issue}</span>
                  </div>
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-300 uppercase shrink-0">
                    Loc: {h.x},{h.y}
                  </span>
                </div>
              ))}

              {/* Lighting report */}
              {analysis.unnaturalLighting.map((l, i) => (
                <div
                  key={`light-${i}`}
                  onMouseEnter={() => onHoverArtifact({ x: l.x, y: l.y, w: l.w, h: l.h, type: 'Lighting Mismatch' })}
                  onMouseLeave={() => onHoverArtifact(null)}
                  className="flex items-start justify-between p-2 rounded-lg bg-amber-950/10 hover:bg-amber-950/25 border border-amber-900/10 hover:border-amber-500/20 transition-all cursor-crosshair group"
                >
                  <div className="space-y-0.5">
                    <span className="font-semibold text-amber-300 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                      Solar Vector Conflictes
                    </span>
                    <span className="text-gray-400 block leading-tight">{l.issue}</span>
                  </div>
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 uppercase shrink-0">
                    Loc: {l.x},{l.y}
                  </span>
                </div>
              ))}

              {/* AI artifacts report */}
              {analysis.aiArtifacts.map((a, i) => (
                <div
                  key={`art-${i}`}
                  onMouseEnter={() => onHoverArtifact({ x: a.x, y: a.y, r: a.r, type: 'Digital Artifact' })}
                  onMouseLeave={() => onHoverArtifact(null)}
                  className="flex items-start justify-between p-2 rounded-lg bg-pink-950/10 hover:bg-pink-950/25 border border-pink-900/10 hover:border-pink-500/10 transition-all cursor-crosshair group"
                >
                  <div className="space-y-0.5">
                    <span className="font-semibold text-pink-300 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-pink-400 shrink-0" />
                      Generative Clutter Halo
                    </span>
                    <span className="text-gray-400 block leading-tight">{a.issue}</span>
                  </div>
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-pink-500/10 text-pink-300 uppercase shrink-0">
                    Loc: {a.x},{a.y}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/5 my-3" />

          {/* Corrective proposals & Suggestions */}
          <div className="space-y-2">
            <span className="text-[10px] font-sans font-extrabold text-cyan-400 tracking-wider uppercase block">
              Suggestions list
            </span>
            <ul className="space-y-1.5 font-sans">
              {analysis.suggestions.map((s, i) => (
                <li key={`sug-${i}`} className="text-[11px] text-gray-400 flex items-start gap-1.5 leading-snug">
                  <CheckCircle className="w-3.5 h-3.5 text-cyan-500 mt-0.5 shrink-0" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Autocorrect primary action button */}
          <button
            onClick={() => onAutoCorrect(analysis.suggestions)}
            className="w-full mt-2 py-3 px-4 bg-gradient-to-r from-emerald-500/20 to-teal-600/20 hover:from-emerald-500 hover:hover:to-teal-600 hover:text-white border border-emerald-500/40 hover:border-emerald-400 text-emerald-300 hover:shadow-lg hover:shadow-emerald-500/10 transition-all rounded-xl text-xs font-bold flex items-center justify-center gap-2 group cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-emerald-400 group-hover:scale-110 group-hover:animate-pulse transition-all" />
            Auto-Correct Identified Issues
            <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1.5 transition-all" />
          </button>
        </div>
      )}
    </div>
  );
}
