import React, { useEffect, useRef, useState } from 'react';
import { BoundingBox } from '../../types/vision';
import {
  X,
  Crop,
  Download,
  Copy,
  Check,
  Maximize2,
  Info,
  Sparkles,
} from 'lucide-react';

interface CropInspectModalProps {
  isOpen: boolean;
  onClose: () => void;
  box: BoundingBox | null;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
}

export const CropInspectModal: React.FC<CropInspectModalProps> = ({
  isOpen,
  onClose,
  box,
  imageUrl,
  imageWidth,
  imageHeight,
}) => {
  const [croppedDataUrl, setCroppedDataUrl] = useState<string | null>(null);
  const [copiedCoords, setCopiedCoords] = useState(false);

  useEffect(() => {
    if (!isOpen || !box || !imageUrl) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const pxX = Math.round(box.x * imageWidth);
      const pxY = Math.round(box.y * imageHeight);
      const pxW = Math.round(box.width * imageWidth);
      const pxH = Math.round(box.height * imageHeight);

      canvas.width = Math.max(1, pxW);
      canvas.height = Math.max(1, pxH);

      ctx.drawImage(img, pxX, pxY, pxW, pxH, 0, 0, pxW, pxH);
      setCroppedDataUrl(canvas.toDataURL('image/png'));
    };
  }, [isOpen, box, imageUrl, imageWidth, imageHeight]);

  if (!isOpen || !box) return null;

  const areaPercent = ((box.width * box.height) * 100).toFixed(2);
  const pxWidth = Math.round(box.width * imageWidth);
  const pxHeight = Math.round(box.height * imageHeight);

  const handleCopyCoco = () => {
    const coco = {
      category_id: box.class_id,
      bbox: [
        Math.round(box.x * imageWidth),
        Math.round(box.y * imageHeight),
        pxWidth,
        pxHeight,
      ],
      area: pxWidth * pxHeight,
      score: box.confidence,
      label: box.label,
    };
    navigator.clipboard.writeText(JSON.stringify(coco, null, 2));
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  const handleDownloadCrop = () => {
    if (!croppedDataUrl) return;
    const a = document.createElement('a');
    a.href = croppedDataUrl;
    a.download = `crop_${box.label.replace(/\s+/g, '_')}_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md select-none animate-in fade-in duration-150">
      <div className="bg-studio-900 border border-cyan-500/30 w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl shadow-cyan-950/40 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-studio-850 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: box.color }}
            />
            <h3 className="text-sm font-bold text-white tracking-wide">
              Crop Inspector: {box.label}
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {(box.confidence * 100).toFixed(1)}% Conf
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Crop Preview Viewport */}
          <div className="w-full h-56 bg-studio-950 rounded-2xl border border-white/10 flex items-center justify-center p-4 overflow-hidden relative group">
            {croppedDataUrl ? (
              <img
                src={croppedDataUrl}
                alt={box.label}
                className="max-h-full max-w-full object-contain rounded-lg shadow-lg"
              />
            ) : (
              <div className="flex items-center gap-2 text-slate-500 text-xs font-mono">
                <Crop className="w-4 h-4 animate-spin" />
                <span>Extracting high-res pixel crop...</span>
              </div>
            )}
            <div className="absolute bottom-2 right-2 px-2 py-1 rounded bg-black/70 text-[10px] font-mono text-slate-300 backdrop-blur-sm border border-white/10">
              {pxWidth} × {pxHeight} px
            </div>
          </div>

          {/* Metric Badges */}
          <div className="grid grid-cols-3 gap-2 text-xs font-mono">
            <div className="p-2.5 bg-studio-950 rounded-xl border border-white/5">
              <span className="text-slate-500 block text-[10px]">IMAGE AREA</span>
              <span className="text-cyan-400 font-bold">{areaPercent}%</span>
            </div>
            <div className="p-2.5 bg-studio-950 rounded-xl border border-white/5">
              <span className="text-slate-500 block text-[10px]">CLASS ID</span>
              <span className="text-purple-400 font-bold">#{box.class_id}</span>
            </div>
            <div className="p-2.5 bg-studio-950 rounded-xl border border-white/5">
              <span className="text-slate-500 block text-[10px]">ASPECT RATIO</span>
              <span className="text-emerald-400 font-bold">
                {(pxWidth / Math.max(1, pxHeight)).toFixed(2)}:1
              </span>
            </div>
          </div>

          {/* Reasoning / Model Attribution */}
          {box.reasoning && (
            <div className="p-3 bg-studio-950/80 rounded-xl border border-white/5 text-xs text-slate-300">
              <span className="font-bold text-cyan-400 block mb-1">Feature Attribution:</span>
              <p className="leading-relaxed">{box.reasoning}</p>
            </div>
          )}

          {/* Normalized COCO Box Coordinates */}
          <div className="p-3 bg-studio-950 rounded-xl border border-white/5 space-y-1">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400 font-mono">COCO Normal [x, y, w, h]:</span>
              <span className="text-amber-400 font-mono font-semibold">
                [{box.x.toFixed(3)}, {box.y.toFixed(3)}, {box.width.toFixed(3)}, {box.height.toFixed(3)}]
              </span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-studio-850 border-t border-white/10 flex items-center justify-between gap-3">
          <button
            onClick={handleCopyCoco}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-studio-900 hover:bg-studio-800 text-slate-200 border border-white/10 text-xs font-semibold transition-all"
          >
            {copiedCoords ? <Check className="w-3.5 h-3.5 text-cyan-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedCoords ? 'Copied COCO!' : 'Copy COCO JSON'}</span>
          </button>

          <button
            onClick={handleDownloadCrop}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Crop PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
};
