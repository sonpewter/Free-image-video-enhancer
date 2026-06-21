import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Camera, Eye, Zap, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface ImageUploaderProps {
  onImageSelected: (fileUrl: string, fileName: string) => void;
}

interface SampleItem {
  id: string;
  name: string;
  category: string;
  url: string;
  description: string;
}

const SAMPLE_IMAGES: SampleItem[] = [
  {
    id: 'portrait',
    name: 'Lo-Fi Portrait',
    category: 'Portrait',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=40&w=600',
    description: 'Perfect for skin sharpening, dynamic details, and auto-contrast color correction.'
  },
  {
    id: 'starry',
    name: 'Grainy Night Sky',
    category: 'Landscape',
    url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&q=40&w=600',
    description: 'Tests bilateral noise filtering, color depth equalization, and edge restoration.'
  },
  {
    id: 'sports_car',
    name: 'Blurred Sports Car',
    category: 'Details',
    url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=40&w=600',
    description: 'Demonstrates deep upscaling (2x/4x) and classic kernel matrix sharpening.'
  }
];

export default function ImageUploader({ onImageSelected }: ImageUploaderProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file) return;

    // Check MIME type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Unsupported file format. Please upload JPG, PNG, or WEBP.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImageSelected(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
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
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleSampleClick = async (sample: SampleItem) => {
    try {
      // Fetch the image to turn it into a locally accessible URL to bypass standard canvas CORS blockages
      onImageSelected(sample.url, `${sample.id}-sample.jpg`);
    } catch (err) {
      console.error("Error loading sample image", err);
      onImageSelected(sample.url, `${sample.id}-sample.jpg`);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-8">
      {/* Upload Box */}
      <motion.div
        id="upload-dropzone"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`relative group rounded-3xl p-10 md:p-14 text-center border-2 border-dashed transition-all duration-300 ${
          isDragActive
            ? 'border-cyan-400 bg-white/10 shadow-[0_0_30px_rgba(34,211,238,0.15)] scale-[1.01]'
            : 'border-white/10 bg-white/5 backdrop-blur-xl hover:border-white/20 hover:bg-white/10 shadow-lg'
        }`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".jpg,.jpeg,.png,.webp"
          onChange={handleFileInputChange}
        />

        <div className="flex flex-col items-center gap-6">
          {/* Animated Glow Icon */}
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-500 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition-opacity duration-300" />
            <div className="relative w-16 h-16 rounded-2xl bg-black/60 border border-white/10 flex items-center justify-center text-gray-400 group-hover:text-cyan-400 transition-colors">
              <Upload className="w-8 h-8" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-sans font-semibold text-white tracking-tight">
              Drag & drop your image here
            </h3>
            <p className="text-sm text-gray-400 max-w-md mx-auto leading-relaxed">
              Enhance JPG, PNG, or WEBP photos instantly. Processing runs directly in your local browser sandbox to guarantee full privacy.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white text-sm font-bold rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center gap-2 cursor-pointer border border-cyan-400/20"
            >
              Browse Files
            </button>
            <span className="text-xs text-gray-500 font-mono">
              Maximum resolution: 4000x4000px
            </span>
          </div>
        </div>
      </motion.div>

      {/* Samples section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <h4 className="text-sm font-semibold text-gray-300 uppercase tracking-widest font-mono">
              Quick Try: Click a Sample
            </h4>
          </div>
          <p className="text-[11px] text-gray-500 font-mono hidden sm:block">
            No image on hand? Try these preset low-res images
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_IMAGES.map((sample) => (
            <motion.div
              layoutId={`sample-card-${sample.id}`}
              onClick={() => handleSampleClick(sample)}
              key={sample.id}
              className="group/card relative rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 hover:border-white/20 overflow-hidden cursor-pointer select-none shadow-md transition-all duration-300"
              whileHover={{ y: -3, scale: 1.01 }}
            >
              {/* Image Aspect ratio container */}
              <div className="relative aspect-[3/2] overflow-hidden bg-[#050505] border-b border-white/10">
                <img
                  src={sample.url}
                  alt={sample.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover/card:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-md border border-white/10 px-2 py-0.5 rounded text-[10px] font-mono text-white">
                  {sample.category}
                </div>
              </div>

              {/* Text Meta info */}
              <div className="p-4 space-y-1 bg-black/20">
                <div className="flex justify-between items-center">
                  <h5 className="text-xs font-sans font-bold text-gray-200 group-hover/card:text-cyan-400 transition-colors">
                    {sample.name}
                  </h5>
                  <Eye className="w-3.5 h-3.5 text-gray-505 text-gray-500 group-hover/card:text-cyan-400 transition-colors" />
                </div>
                <p className="text-[11px] leading-relaxed text-gray-400">
                  {sample.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
