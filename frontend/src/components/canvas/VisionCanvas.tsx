import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  BoundingBox,
  SegmentationMask,
  OCRLine,
  LayerVisibility,
  ProcessedImageResponse,
} from '../../types/vision';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Layers,
  Eye,
  EyeOff,
  Copy,
  Scissors,
  Check,
  Flame,
  FileText,
  Boxes,
  HelpCircle,
} from 'lucide-react';

interface VisionCanvasProps {
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  detections: BoundingBox[];
  segmentationMasks: SegmentationMask[];
  ocrLines: OCRLine[];
  heatmapUrl?: string;
  vqaRegion?: BoundingBox;
  processedImage?: ProcessedImageResponse | null;
  activeLayers: LayerVisibility;
  onToggleLayer: (layer: keyof LayerVisibility) => void;
  hoveredDetectionId?: string | null;
  onHoverDetection: (id: string | null) => void;
  onSelectDetection?: (box: BoundingBox) => void;
}

export const VisionCanvas: React.FC<VisionCanvasProps> = ({
  imageUrl,
  imageWidth,
  imageHeight,
  detections,
  segmentationMasks,
  ocrLines,
  heatmapUrl,
  vqaRegion,
  processedImage,
  activeLayers,
  onToggleLayer,
  hoveredDetectionId,
  onHoverDetection,
  onSelectDetection,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isSpacePressed, setIsSpacePressed] = useState<boolean>(false);
  const [splitPosition, setSplitPosition] = useState<number>(50); // percentage 0 to 100
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [croppedPreview, setCroppedPreview] = useState<string | null>(null);

  // Reset or Fit view on image load
  const fitToScreen = useCallback(() => {
    if (!containerRef.current || !imageWidth || !imageHeight) return;
    const container = containerRef.current.getBoundingClientRect();
    const padding = 60;
    const scaleX = (container.width - padding) / imageWidth;
    const scaleY = (container.height - padding) / imageHeight;
    const initialScale = Math.min(scaleX, scaleY, 1.2);
    setScale(Math.max(0.2, initialScale));
    setPan({ x: 0, y: 0 });
  }, [imageWidth, imageHeight]);

  useEffect(() => {
    fitToScreen();
  }, [imageUrl, fitToScreen]);

  // Handle Spacebar pan toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        setIsSpacePressed(true);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setIsSpacePressed(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // Handle Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.85;
    setScale((prev) => Math.min(5.0, Math.max(0.1, prev * zoomFactor)));
  };

  // Mouse Drag Pan
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0 || e.button === 1 || isSpacePressed) {
      setIsDragging(true);
      setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Click-to-crop detection handler
  const handleCropBox = (box: BoundingBox, e: React.MouseEvent) => {
    e.stopPropagation();
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const [x1, y1, x2, y2] = box.pixel_box && box.pixel_box.length === 4
        ? box.pixel_box
        : [
            Math.round(box.x * imageWidth),
            Math.round(box.y * imageHeight),
            Math.round((box.x + box.width) * imageWidth),
            Math.round((box.y + box.height) * imageHeight),
          ];
      const w = Math.max(10, x2 - x1);
      const h = Math.max(10, y2 - y1);
      canvas.width = w;
      canvas.height = h;
      if (ctx) {
        ctx.drawImage(img, x1, y1, w, h, 0, 0, w, h);
        setCroppedPreview(canvas.toDataURL('image/png'));
      }
    };
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full overflow-hidden bg-studio-950 canvas-grid flex items-center justify-center select-none ${
        isSpacePressed || isDragging ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
      }`}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Zoom / Pan Canvas Content */}
      <div
        className="relative transition-transform duration-75 origin-center will-change-transform shadow-2xl"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
          width: imageWidth || 800,
          height: imageHeight || 600,
        }}
      >
        {/* Base Image */}
        <img
          src={imageUrl}
          alt="Vision Canvas Asset"
          className="w-full h-full object-contain pointer-events-none rounded border border-white/10"
          draggable={false}
        />

        {/* Heatmap Layer */}
        {activeLayers.confidenceHeatmap && heatmapUrl && (
          <img
            src={heatmapUrl}
            alt="Confidence Heatmap"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none mix-blend-screen opacity-75"
          />
        )}

        {/* Split Comparison View (Before / After) */}
        {activeLayers.splitComparison && processedImage && processedImage.processed_url && (
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ clipPath: `inset(0 0 0 ${splitPosition}%)` }}
          >
            <img
              src={processedImage.processed_url}
              alt="Processed Output"
              className="w-full h-full object-contain"
            />
          </div>
        )}

        {/* Split Comparison Slider Handle */}
        {activeLayers.splitComparison && processedImage && (
          <div
            className="absolute top-0 bottom-0 w-1 bg-cyan-400 cursor-ew-resize z-30 pointer-events-auto shadow-lg"
            style={{ left: `${splitPosition}%` }}
            onMouseDown={(e) => {
              e.stopPropagation();
              const handleDrag = (moveEvent: MouseEvent) => {
                if (!containerRef.current) return;
                const rect = containerRef.current.getBoundingClientRect();
                const pos = ((moveEvent.clientX - rect.left) / rect.width) * 100;
                setSplitPosition(Math.max(0, Math.min(100, pos)));
              };
              const handleStop = () => {
                window.removeEventListener('mousemove', handleDrag);
                window.removeEventListener('mouseup', handleStop);
              };
              window.addEventListener('mousemove', handleDrag);
              window.addEventListener('mouseup', handleStop);
            }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 bg-cyan-500 rounded-full flex items-center justify-center text-black shadow-md border-2 border-white">
              <span className="text-[10px] font-bold">⇔</span>
            </div>
          </div>
        )}

        {/* SVG Interactive Multi-Layer Overlay */}
        <svg
          className="absolute inset-0 w-full h-full overlay-svg pointer-events-none"
          viewBox={`0 0 ${imageWidth || 800} ${imageHeight || 600}`}
        >
          {/* SAM 2 Segmentation Masks Layer */}
          {activeLayers.segmentationMasks &&
            segmentationMasks.map((mask) => {
              const pointsStr = mask.polygon
                .map(([px, py]) => `${px * imageWidth},${py * imageHeight}`)
                .join(' ');
              return (
                <g key={mask.id} className="pointer-events-auto">
                  <polygon
                    points={pointsStr}
                    fill={mask.color}
                    fillOpacity="0.32"
                    stroke={mask.color}
                    strokeWidth="2.5"
                    strokeDasharray="4 2"
                    className="transition-all hover:fill-opacity-55 cursor-pointer"
                  />
                </g>
              );
            })}

          {/* OCR Word/Line Spans Layer */}
          {activeLayers.ocrSpans &&
            ocrLines.map((line) => {
              const [x1, y1, x2, y2] = line.bbox;
              return (
                <g
                  key={line.id}
                  className="pointer-events-auto cursor-pointer group"
                  onClick={() => handleCopyText(line.text)}
                >
                  <rect
                    x={x1}
                    y={y1}
                    width={x2 - x1}
                    height={y2 - y1}
                    fill="rgba(59, 130, 246, 0.18)"
                    stroke="#60a5fa"
                    strokeWidth="1.5"
                    className="hover:fill-blue-500/40 transition-colors"
                  />
                  <text
                    x={x1 + 4}
                    y={Math.max(12, y1 - 4)}
                    fill="#93c5fd"
                    fontSize="11"
                    fontFamily="monospace"
                    className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 font-semibold"
                  >
                    {line.text.slice(0, 30)} (click to copy)
                  </text>
                </g>
              );
            })}

          {/* YOLO & Prompted Bounding Boxes Layer */}
          {activeLayers.boundingBoxes &&
            detections.map((box) => {
              const bx = box.x * imageWidth;
              const by = box.y * imageHeight;
              const bw = box.width * imageWidth;
              const bh = box.height * imageHeight;
              const isHovered = hoveredDetectionId === box.id;

              return (
                <g
                  key={box.id}
                  className="pointer-events-auto cursor-pointer"
                  onMouseEnter={() => onHoverDetection(box.id)}
                  onMouseLeave={() => onHoverDetection(null)}
                  onClick={() => onSelectDetection && onSelectDetection(box)}
                >
                  {/* Bounding box rectangle */}
                  <rect
                    x={bx}
                    y={by}
                    width={bw}
                    height={bh}
                    fill={isHovered ? 'rgba(6, 182, 212, 0.15)' : 'none'}
                    stroke={box.color || '#06b6d4'}
                    strokeWidth={isHovered ? '3.5' : '2'}
                    className="transition-all duration-150"
                  />

                  {/* Corner Accent Grips */}
                  <rect x={bx - 2} y={by - 2} width="5" height="5" fill="#fff" />
                  <rect x={bx + bw - 3} y={by - 2} width="5" height="5" fill="#fff" />
                  <rect x={bx - 2} y={by + bh - 3} width="5" height="5" fill="#fff" />
                  <rect x={bx + bw - 3} y={by + bh - 3} width="5" height="5" fill="#fff" />

                  {/* Label Badge */}
                  <g transform={`translate(${bx}, ${Math.max(0, by - 24)})`}>
                    <rect
                      x="0"
                      y="0"
                      width={Math.max(120, box.label.length * 8 + 48)}
                      height="22"
                      fill={box.color || '#06b6d4'}
                      rx="3"
                      className="shadow-sm"
                    />
                    <text
                      x="6"
                      y="15"
                      fill="#0f172a"
                      fontSize="11"
                      fontWeight="bold"
                      fontFamily="system-ui, sans-serif"
                    >
                      {box.label} {Math.round(box.confidence * 100)}%
                    </text>
                  </g>
                </g>
              );
            })}

          {/* Visual Q&A Region of Interest Spotlight */}
          {activeLayers.vqaRegion && vqaRegion && (
            <g className="pointer-events-auto">
              <rect
                x={vqaRegion.x * imageWidth}
                y={vqaRegion.y * imageHeight}
                width={vqaRegion.width * imageWidth}
                height={vqaRegion.height * imageHeight}
                fill="rgba(245, 158, 11, 0.18)"
                stroke="#f59e0b"
                strokeWidth="3.5"
                strokeDasharray="6 3"
                className="animate-pulse"
              />
              <g
                transform={`translate(${vqaRegion.x * imageWidth}, ${Math.max(
                  0,
                  vqaRegion.y * imageHeight - 24
                )})`}
              >
                <rect x="0" y="0" width="160" height="22" fill="#f59e0b" rx="3" />
                <text x="6" y="15" fill="#000" fontSize="11" fontWeight="bold">
                  🎯 VQA Target Grounding
                </text>
              </g>
            </g>
          )}
        </svg>
      </div>

      {/* Floating Canvas Action Toolbar (Top Center) */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 p-1.5 bg-studio-900/90 backdrop-blur-md rounded-xl border border-white/10 shadow-2xl z-20">
        <button
          onClick={() => onToggleLayer('boundingBoxes')}
          title="Toggle Bounding Boxes"
          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
            activeLayers.boundingBoxes
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Boxes className="w-3.5 h-3.5" />
          <span>Boxes ({detections.length})</span>
        </button>

        <button
          onClick={() => onToggleLayer('segmentationMasks')}
          title="Toggle SAM 2 Masks"
          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
            activeLayers.segmentationMasks
              ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Masks ({segmentationMasks.length})</span>
        </button>

        <button
          onClick={() => onToggleLayer('ocrSpans')}
          title="Toggle OCR Text Spans"
          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
            activeLayers.ocrSpans
              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>OCR ({ocrLines.length})</span>
        </button>

        <button
          onClick={() => onToggleLayer('confidenceHeatmap')}
          title="Toggle Confidence Heatmap"
          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
            activeLayers.confidenceHeatmap
              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Heatmap</span>
        </button>

        {processedImage && (
          <button
            onClick={() => onToggleLayer('splitComparison')}
            title="Toggle Before/After Split Comparison"
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
              activeLayers.splitComparison
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <span>Split Slider</span>
          </button>
        )}
      </div>

      {/* Floating Canvas Navigation Controls (Bottom Right) */}
      <div className="absolute bottom-6 right-6 flex items-center gap-2 p-1.5 bg-studio-900/90 backdrop-blur-md rounded-xl border border-white/10 shadow-2xl z-20">
        <button
          onClick={() => setScale((s) => Math.max(0.1, s * 0.85))}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-xs font-mono font-medium text-slate-300 px-1 w-12 text-center">
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={() => setScale((s) => Math.min(5.0, s * 1.15))}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <div className="h-4 w-px bg-slate-700" />
        <button
          onClick={fitToScreen}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title="Fit to Screen"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            setScale(1);
            setPan({ x: 0, y: 0 });
          }}
          className="p-1.5 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title="Reset 100%"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Copied Alert Toast */}
      {copiedText && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-cyan-500 text-slate-950 font-medium px-4 py-1.5 rounded-full text-xs shadow-lg flex items-center gap-1.5 animate-bounce z-30">
          <Check className="w-3.5 h-3.5" />
          <span>Copied OCR text: "{copiedText.slice(0, 25)}..."</span>
        </div>
      )}

      {/* Cropped Preview Modal */}
      {croppedPreview && (
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-studio-900 border border-white/10 rounded-2xl p-5 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                <Scissors className="w-4 h-4 text-cyan-400" />
                <span>Cropped Detection</span>
              </h4>
              <button
                onClick={() => setCroppedPreview(null)}
                className="text-slate-400 hover:text-white text-xs"
              >
                ✕ Close
              </button>
            </div>
            <div className="p-2 bg-studio-950 rounded-xl border border-white/5 flex items-center justify-center">
              <img src={croppedPreview} alt="Crop" className="max-h-48 rounded object-contain" />
            </div>
            <div className="flex gap-2">
              <a
                href={croppedPreview}
                download="detection_crop.png"
                className="flex-1 py-2 text-center text-xs font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg transition-colors"
              >
                Download PNG
              </a>
              <button
                onClick={() => setCroppedPreview(null)}
                className="px-3 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
