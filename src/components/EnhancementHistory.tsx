import React from 'react';
import { ImageHistoryItem } from '../types';
import { 
  History, Calendar, Info, Download, Trash2, ArrowRightLeft, Cpu 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface EnhancementHistoryProps {
  items: ImageHistoryItem[];
  onSelect: (item: ImageHistoryItem) => void;
  onRemove: (id: string) => void;
  selectedId: string | null;
}

export default function EnhancementHistory({
  items,
  onSelect,
  onRemove,
  selectedId
}: EnhancementHistoryProps) {

  const handleDownload = (e: React.MouseEvent, item: ImageHistoryItem) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.download = `enhanced_${item.name.replace(/\.[^/.]+$/, '')}.png`;
    link.href = item.enhancedUrl;
    link.click();
  };

  if (items.length === 0) {
    return (
      <div id="empty-history" className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 text-center select-none">
        <div className="flex flex-col items-center gap-3">
          <History className="w-8 h-8 text-gray-600" />
          <div className="space-y-1">
            <h4 className="text-xs font-semibold text-gray-400 font-sans">
              No enhancement history yet
            </h4>
            <p className="text-[11px] text-gray-500 max-w-xs leading-normal">
              Enhanced photos in this session will appear here for fast toggling and downloads.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div id="history-shelf" className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5">
          <History className="w-4 h-4 text-cyan-400" />
          <h4 className="text-xs font-semibold text-gray-300 uppercase tracking-widest font-mono">
            Enhancement Log ({items.length})
          </h4>
        </div>
        <p className="text-[10px] font-mono text-gray-500">
          Click any thumbnail to reload session compare
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        <AnimatePresence initial={false}>
          {items.map((item) => {
            const isSelected = selectedId === item.id;
            const dateStr = new Date(item.timestamp).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            });

            return (
              <motion.div
                id={`history-card-${item.id}`}
                key={item.id}
                layoutId={`history-card-${item.id}`}
                onClick={() => onSelect(item)}
                className={`group/history relative bg-white/5 backdrop-blur-xl rounded-xl overflow-hidden border cursor-pointer transition-all ${
                  isSelected
                    ? 'border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.15)] bg-white/10'
                    : 'border-white/10 hover:border-white/20 hover:bg-white/10'
                }`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -2 }}
              >
                {/* Thumbnails split layout */}
                <div className="relative aspect-[16/10] overflow-hidden bg-[#050505] flex">
                  {/* Left half: Original */}
                  <div className="w-1/2 h-full overflow-hidden border-r border-white/10 relative">
                    <img
                      src={item.originalUrl}
                      alt="Original thumbnail"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-1 left-1 px-1 bg-black/60 backdrop-blur-md rounded text-[9px] font-mono text-gray-300 border border-white/5">
                      Before
                    </span>
                  </div>

                  {/* Right half: Enhanced */}
                  <div className="w-1/2 h-full overflow-hidden relative">
                    <img
                      src={item.enhancedUrl}
                      alt="Enhanced thumbnail"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-1 right-1 px-1 bg-cyan-950/80 backdrop-blur-md rounded text-[9px] font-mono text-cyan-400 border border-cyan-500/20">
                      After
                    </span>
                  </div>

                  {/* Quick-select state checkmark */}
                  {isSelected && (
                    <div className="absolute top-2 left-2 bg-cyan-400 rounded-full p-0.5 shadow-md">
                      <Cpu className="w-3.5 h-3.5 text-slate-950" />
                    </div>
                  )}

                  {/* Interactive Trigger Overlay */}
                  <div className="absolute inset-0 bg-black/65 opacity-0 group-hover/history:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-xs">
                    <button
                      onClick={(e) => handleDownload(e, item)}
                      className="p-1.5 bg-cyan-500 hover:bg-cyan-400 active:scale-95 transition-transform rounded-lg text-slate-950 cursor-pointer"
                      title="Download full quality PNG"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemove(item.id);
                      }}
                      className="p-1.5 bg-rose-500 hover:bg-rose-400 active:scale-95 transition-transform rounded-lg text-white cursor-pointer"
                      title="Remove from history"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Details Footer */}
                <div className="p-3 space-y-1 select-none bg-black/20">
                  <div className="flex justify-between items-center">
                    <h5 className="text-[11px] font-bold text-gray-200 truncate max-w-[70%]">
                      {item.name}
                    </h5>
                    <span className="text-[10px] font-mono text-gray-500">
                      {dateStr}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-gray-500" />
                      {item.enhancedWidth}x{item.enhancedHeight}
                    </span>
                    <span className="text-[9px] bg-black/40 px-1 py-0.5 border border-white/5 rounded text-gray-400">
                      {item.settings.upscale}x scale
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
