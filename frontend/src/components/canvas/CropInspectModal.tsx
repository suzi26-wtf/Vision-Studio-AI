import React, { useState, useEffect } from 'react';
import { BoundingBox } from '../../types/vision';
import {
  Scissors,
  Download,
  Copy,
  Check,
  X,
  Tag,
  Maximize2,
  Percent,
  FileCode,
  Sparkles,
} from 'lucide-react';

interface CropInspectModalProps {
  box: BoundingBox | null;
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  onClose: () => void;
}

export const CropInspectModal: React.FC<CropInspectModalProps> = ({
  box,
  imageUrl,
  imageWidth,
  imageHeight,
  onClose,
}) => {
  const [croppedUrl, setCroppedUrl] = useState<string | null>(null);
  const [copiedCoords, setCopiedCoords] = useState(false);

  useEffect(() => {
    if (!box || !imageUrl) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const [x1, y1, x2, y2] =
        box.pixel_box && box.pixel_box.length === 4
          ? box.pixel_box
          : [
              Math.round(box.x * imageWidth),
              Math.round(box.y * imageHeight),
              Math.round((box.x + box.width) * imageWidth),
              Math.round((box.y + box.height) * imageHeight),
            ];

      const cropW = Math.max(10, x2 - x1);
      const cropH = Math.max(10, y2 - y1);
      canvas.width = cropW;
      canvas.height = cropH;

      if (ctx) {
        ctx.drawImage(img, x1, y1, cropW, cropH, 0, 0, cropW, cropH);
        setCroppedUrl(canvas.toDataURL('image/png'));
      }
    };
  }, [box, imageUrl, imageWidth, imageHeight]);

  if (!box) return null;

  const areaPercent = ((box.width * box.height) * 100).toFixed(1);
  const pixelDims =
    box.pixel_box && box.pixel_box.length === 4
      ? `${box.pixel_box[2] - box.pixel_box[0]} × ${box.pixel_box[3] - box.pixel_box[1]} px`
      : `${Math.round(box.width * imageWidth)} × ${Math.round(box.height * imageHeight)} px`;

  const handleCopyCOCO = () => {
    const cocoBox = {
      category: box.label,
      confidence: box.confidence,
      bbox_coco: [
        Math.round(box.x * imageWidth),
        Math.round(box.y * imageHeight),
        Math.round(box.width * imageWidth),
        Math.round(box.height * imageHeight),
      ],
      normalized_yolo: [
        Number((box.x + box.width / 2).toFixed(4)),
        Number((box.y + box.height / 2).toFixed(4)),
        Number(box.width.toFixed(4)),
        Number(box.height.toFixed(4)),
      ],
    };
    navigator.clipboard.writeText(JSON.stringify(cocoBox, null, 2));
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none">
      <div className="bg-studio-900 border border-white/15 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl space-y-4 p-6 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Object Crop & Spatial Inspector</span>
              </h3>
              <p className="text-[11px] text-slate-400 font-mono">ID: {box.id}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Cropped Image Viewport */}
        <div className="relative rounded-xl overflow-hidden bg-studio-950 border border-white/10 p-4 flex items-center justify-center min-h-[180px]">
          {croppedUrl ? (
            <img
              src={croppedUrl}
              alt={box.label}
              className="max-h-56 max-w-full object-contain rounded-lg shadow-lg border border-white/10"
            />
          ) : (
            <div className="text-xs text-slate-500 animate-pulse">Rendering high-res crop...</div>
          )}
          <span
            className="absolute top-3 left-3 px-2 py-0.5 rounded-full text-[10px] font-bold text-slate-950 shadow"
            style={{ backgroundColor: box.color || '#06b6d4' }}
          >
            {box.label}
          </span>
        </div>

        {/* Spatial Metrics Grid */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-2.5 bg-studio-950 rounded-xl border border-white/5 space-y-0.5">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>Confidence</span>
            </span>
            <p className="text-base font-bold font-mono text-cyan-400">
              {(box.confidence * 100).toFixed(1)}%
            </p>
          </div>

          <div className="p-2.5 bg-studio-950 rounded-xl border border-white/5 space-y-0.5">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Percent className="w-3 h-3 text-purple-400" />
              <span>Frame Area</span>
            </span>
            <p className="text-base font-bold font-mono text-purple-400">{areaPercent}%</p>
          </div>

          <div className="p-2.5 bg-studio-950 rounded-xl border border-white/5 space-y-0.5">
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <Maximize2 className="w-3 h-3 text-emerald-400" />
              <span>Resolution</span>
            </span>
            <p className="text-xs font-bold font-mono text-emerald-400 truncate mt-1">
              {pixelDims}
            </p>
          </div>
        </div>

        {/* Explainability Reasoning */}
        {box.reasoning && (
          <div className="p-3 bg-studio-950/80 rounded-xl border border-white/5 text-xs text-slate-300 leading-relaxed">
            <span className="font-semibold text-cyan-400">Model Reasoning: </span>
            {box.reasoning}
          </div>
        )}

        {/* Coordinates Details */}
        <div className="p-2.5 bg-studio-950 rounded-xl border border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>COCO [x, y, w, h]:</span>
          <span className="text-white font-bold">
            [{Math.round(box.x * imageWidth)}, {Math.round(box.y * imageHeight)},{' '}
            {Math.round(box.width * imageWidth)}, {Math.round(box.height * imageHeight)}]
          </span>
        </div>

        {/* Modal Action Buttons */}
        <div className="flex gap-2 pt-2 border-t border-white/10">
          {croppedUrl && (
            <a
              href={croppedUrl}
              download={`crop_${box.label.toLowerCase().replace(/\s+/g, '_')}.png`}
              className="flex-1 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <Download className="w-4 h-4" />
              <span>Download Crop (PNG)</span>
            </a>
          )}
          <button
            onClick={handleCopyCOCO}
            className="px-4 py-2.5 bg-studio-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-2 border border-white/10 transition-colors"
          >
            {copiedCoords ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedCoords ? 'Copied' : 'Copy COCO JSON'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
