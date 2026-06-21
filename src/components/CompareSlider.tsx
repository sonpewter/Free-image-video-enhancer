import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeftRight, Sparkles, Image as ImageIcon } from 'lucide-react';

interface CompareSliderProps {
  originalUrl: string;
  enhancedUrl: string;
  originalLabel?: string;
  enhancedLabel?: string;
}

export default function CompareSlider({
  originalUrl,
  enhancedUrl,
  originalLabel = "Original",
  enhancedLabel = "Enhanced"
}: CompareSliderProps) {
  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle both mouse and touch events
  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const position = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(position);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    if (e.touches && e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  useEffect(() => {
    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  return (
    <div 
      id="compare-slider-wrapper"
      className="relative w-full aspect-video md:aspect-[16/10] bg-[#050505] rounded-3xl overflow-hidden shadow-2xl border border-white/10 select-none cursor-ew-resize group"
      ref={containerRef}
      onMouseDown={(e) => {
        e.preventDefault();
        setIsDragging(true);
        handleMove(e.clientX);
      }}
      onTouchStart={(e) => {
        setIsDragging(true);
        if (e.touches && e.touches[0]) {
          handleMove(e.touches[0].clientX);
        }
      }}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
    >
      {/* Enhanced Image (Underlay - Background) */}
      <img
        id="slider-enhanced-img"
        src={enhancedUrl}
        alt="AI Enhanced"
        className="absolute top-0 left-0 w-full h-full object-contain pointer-events-none"
        referrerPolicy="no-referrer"
      />

      {/* Original Image (Overlay with clipping width) */}
      <div
        id="slider-original-container"
        className="absolute top-0 left-0 h-full overflow-hidden pointer-events-none"
        style={{ width: `${sliderPosition}%` }}
      >
        <img
          id="slider-original-img"
          src={originalUrl}
          alt="Original"
          className="absolute top-0 left-0 h-full object-contain pointer-events-none"
          style={{ 
            // Lock width to the parent container width to ensure correct scales
            width: containerRef.current?.getBoundingClientRect().width || '100vw',
            maxWidth: 'none',
          }}
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Interactive Divider Handle Line */}
      <div
        id="slider-divider-line"
        className="absolute top-0 bottom-0 w-[2px] bg-cyan-400 cursor-ew-resize"
        style={{ left: `${sliderPosition}%` }}
      >
        {/* Glow Element */}
        <div className="absolute top-0 bottom-0 -left-[1px] -right-[1px] bg-cyan-400/40 opacity-70 blur-sm pointer-events-none" />

        {/* Handle Button */}
        <div
          id="slider-handle-button"
          className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-[#09090b] border border-white/20 rounded-full shadow-2xl flex items-center justify-center transition-transform hover:scale-110 active:scale-95 ${
            isDragging ? 'scale-115 border-cyan-400 ring-2 ring-cyan-500/30' : ''
          }`}
        >
          <ArrowLeftRight className="w-5 h-5 text-cyan-400" />
        </div>
      </div>

      {/* Floating Indicators / Labels */}
      <div className="absolute top-4 left-4 flex gap-1 items-center bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-mono font-medium text-gray-300 border border-white/10 select-none pointer-events-none">
        <ImageIcon className="w-3.5 h-3.5 text-gray-550 text-gray-500" />
        {originalLabel}
      </div>

      <div className="absolute top-4 right-4 flex gap-1 items-center bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-mono font-medium text-cyan-400 border border-white/10 select-none pointer-events-none">
        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
        {enhancedLabel}
      </div>

      {/* Toggle Quick Instructions overlay on hover */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-3.5 py-1 rounded-full text-[10px] font-sans font-medium text-gray-300 border border-white/5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        Drag slider left or right to compare details
      </div>
    </div>
  );
}
