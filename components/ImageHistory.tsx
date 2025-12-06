import React from 'react';
import { GeneratedImage } from '../types';
import { Download, Clock } from 'lucide-react';

interface ImageHistoryProps {
  images: GeneratedImage[];
  onSelect: (image: GeneratedImage) => void;
  activeId?: string;
}

export const ImageHistory: React.FC<ImageHistoryProps> = ({ images, onSelect, activeId }) => {
  if (images.length === 0) {
    return (
      <div className="text-center py-10 text-slate-500">
        <p>No history yet. Generate your first image!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-1">
      {images.map((img) => (
        <div 
          key={img.id}
          onClick={() => onSelect(img)}
          className={`
            group relative aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all
            ${activeId === img.id ? 'border-blue-500 shadow-blue-500/20 shadow-lg' : 'border-transparent hover:border-slate-600'}
          `}
        >
          <img 
            src={`data:image/png;base64,${img.base64}`} 
            alt={img.prompt}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
            <p className="text-white text-xs line-clamp-2 mb-2">{img.prompt}</p>
            <div className="flex justify-between items-center text-slate-300">
              <span className="text-[10px] bg-slate-800/80 px-1.5 py-0.5 rounded">{img.aspectRatio}</span>
              <Download size={14} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};