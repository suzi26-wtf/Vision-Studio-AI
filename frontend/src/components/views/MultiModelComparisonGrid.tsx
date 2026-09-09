import React, { useState, useEffect } from 'react';
import {
  MediaAsset,
  DetectionResponse,
  SegmentationResponse,
  OCRResponse,
  CaptionResponse,
} from '../../types/vision';
import {
  runObjectDetection,
  runSegmentation,
  runOCR,
  runCaption,
} from '../../services/api';
import {
  Layers,
  Sparkles,
  Zap,
  Type,
  Eye,
  RefreshCw,
  Cpu,
  CheckCircle2,
  Clock,
  Maximize2,
  Activity,
} from 'lucide-react';

interface MultiModelComparisonGridProps {
  asset: MediaAsset | null;
  cachedDetection?: DetectionResponse | null;
  cachedSegmentation?: SegmentationResponse | null;
  cachedOCR?: OCRResponse | null;
  cachedCaption?: CaptionResponse | null;
}

export const MultiModelComparisonGrid: React.FC<MultiModelComparisonGridProps> = ({
  asset,
  cachedDetection,
  cachedSegmentation,
  cachedOCR,
  cachedCaption,
}) => {
  const [detection, setDetection] = useState<DetectionResponse | null>(cachedDetection || null);
  const [segmentation, setSegmentation] = useState<SegmentationResponse | null>(cachedSegmentation || null);
  const [ocr, setOcr] = useState<OCRResponse | null>(cachedOCR || null);
  const [caption, setCaption] = useState<CaptionResponse | null>(cachedCaption || null);

  const [loadingYolo, setLoadingYolo] = useState(false);
  const [loadingSam, setLoadingSam] = useState(false);
  const [loadingOcr, setLoadingOcr] = useState(false);
  const [loadingGemini, setLoadingGemini] = useState(false);
  const [quadrant4Mode, setQuadrant4Mode] = useState<'ocr' | 'gemini'>('ocr');

  useEffect(() => {
    if (cachedDetection) setDetection(cachedDetection);
    if (cachedSegmentation) setSegmentation(cachedSegmentation);
    if (cachedOCR) setOcr(cachedOCR);
    if (cachedCaption) setCaption(cachedCaption);
  }, [cachedDetection, cachedSegmentation, cachedOCR, cachedCaption]);

  const runAllModels = async () => {
    if (!asset) return;

    // Run YOLO
    setLoadingYolo(true);
    runObjectDetection(asset.id, 0.4, 0.5, 50)
      .then((data) => setDetection(data))
      .catch((e) => console.error('YOLO error', e))
      .finally(() => setLoadingYolo(false));

    // Run SAM 2
    setLoadingSam(true);
    runSegmentation(asset.id)
      .then((data) => setSegmentation(data))
      .catch((e) => console.error('SAM 2 error', e))
      .finally(() => setLoadingSam(false));

    // Run OCR
    setLoadingOcr(true);
    runOCR(asset.id)
      .then((data) => setOcr(data))
      .catch((e) => console.error('OCR error', e))
      .finally(() => setLoadingOcr(false));

    // Run Gemini Vision
    setLoadingGemini(true);
    runCaption(asset.id)
      .then((data) => setCaption(data))
      .catch((e) => console.error('Gemini error', e))
      .finally(() => setLoadingGemini(false));
  };

  const isRunningAny = loadingYolo || loadingSam || loadingOcr || loadingGemini;

  if (!asset) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-studio-950 p-8 text-center">
        <Layers className="w-16 h-16 text-cyan-500/40 mb-4 animate-pulse" />
        <h3 className="text-xl font-bold text-white mb-2">No Active Media Selected</h3>
        <p className="text-sm text-slate-400 max-w-md">
          Please select an image from the sidebar showcase or upload your own file to inspect it across the 4-way model comparison grid.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-studio-950 overflow-y-auto">
      {/* Top Action & Benchmark Bar */}
      <div className="p-4 px-6 border-b border-white/10 bg-studio-900/60 backdrop-blur-md flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
              <Layers className="w-4 h-4" />
            </span>
            <h2 className="text-lg font-bold text-white tracking-wide">
              4-Way Synchronized Model Comparison
            </h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-studio-800 text-slate-400 border border-white/10">
              {asset.filename} ({asset.width}×{asset.height})
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Real-time visual comparison across Edge Object Detection, Semantic Mask Generation, and Multimodal Understanding.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={runAllModels}
            disabled={isRunningAny}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-medium text-xs shadow-lg shadow-cyan-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRunningAny ? 'animate-spin' : ''}`} />
            <span>{isRunningAny ? 'Running 4 Vision Models...' : 'Execute All 4 Models'}</span>
          </button>
        </div>
      </div>

      {/* Metrics Summary Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 px-6 py-3 bg-studio-900/30 border-b border-white/5 text-xs">
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>YOLO Latency:</span>
          <span className="font-mono text-cyan-300 font-bold">
            {detection ? `${detection.execution_time_ms.toFixed(1)} ms` : 'Idle'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-3.5 h-3.5 text-purple-400" />
          <span>SAM 2 Latency:</span>
          <span className="font-mono text-purple-300 font-bold">
            {segmentation ? `${segmentation.execution_time_ms.toFixed(1)} ms` : 'Idle'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Clock className="w-3.5 h-3.5 text-amber-400" />
          <span>OCR Latency:</span>
          <span className="font-mono text-amber-300 font-bold">
            {ocr ? `${ocr.execution_time_ms.toFixed(1)} ms` : 'Idle'}
          </span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
          <span>Gemini Latency:</span>
          <span className="font-mono text-emerald-300 font-bold">
            {caption ? `${caption.execution_time_ms.toFixed(1)} ms` : 'Idle'}
          </span>
        </div>
      </div>

      {/* 2x2 Synchronized Quadrant Grid */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
        {/* Quadrant 1: Raw Input */}
        <div className="flex flex-col bg-studio-900/80 border border-white/10 rounded-2xl overflow-hidden shadow-xl">
          <div className="px-4 py-3 bg-studio-850/80 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold text-white">1. Raw Input Image</span>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Unfiltered Baseline</span>
          </div>
          <div className="relative flex-1 min-h-[300px] flex items-center justify-center p-4 bg-studio-950/60 overflow-hidden">
            <img
              src={asset.url}
              alt="Raw Baseline"
              className="max-h-[320px] max-w-full object-contain rounded-lg shadow-md"
            />
          </div>
          <div className="p-3 bg-studio-900/60 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Dimensions: {asset.width} × {asset.height} px</span>
            <span>Size: {(asset.file_size_bytes / 1024).toFixed(1)} KB</span>
          </div>
        </div>

        {/* Quadrant 2: YOLOv12 Real-Time Detection */}
        <div className="flex flex-col bg-studio-900/80 border border-cyan-500/30 rounded-2xl overflow-hidden shadow-xl shadow-cyan-950/20">
          <div className="px-4 py-3 bg-studio-850/80 border-b border-cyan-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold text-cyan-300">2. YOLOv12 Edge Detection</span>
            </div>
            {detection && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">
                {detection.total_objects} Objects | {detection.execution_time_ms.toFixed(1)} ms
              </span>
            )}
          </div>
          <div className="relative flex-1 min-h-[300px] flex items-center justify-center p-4 bg-studio-950/60 overflow-hidden">
            {loadingYolo ? (
              <div className="flex flex-col items-center gap-2 text-cyan-400">
                <RefreshCw className="w-6 h-6 animate-spin" />
                <span className="text-xs font-mono">Running YOLOv12 inference...</span>
              </div>
            ) : (
              <div className="relative inline-block max-h-[320px] max-w-full">
                <img
                  src={asset.url}
                  alt="YOLO Detection"
                  className="max-h-[320px] max-w-full object-contain rounded-lg"
                />
                {detection && (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    {detection.detections.map((box) => (
                      <g key={box.id}>
                        <rect
                          x={`${box.x * 100}%`}
                          y={`${box.y * 100}%`}
                          width={`${box.width * 100}%`}
                          height={`${box.height * 100}%`}
                          fill="rgba(6, 182, 212, 0.15)"
                          stroke={box.color || '#06b6d4'}
                          strokeWidth="2"
                        />
                        <text
                          x={`${box.x * 100}%`}
                          y={`${Math.max(box.y * 100 - 1, 3)}%`}
                          fill="#ffffff"
                          fontSize="9"
                          fontWeight="bold"
                          className="font-mono drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]"
                        >
                          {box.label} {(box.confidence * 100).toFixed(0)}%
                        </text>
                      </g>
                    ))}
                  </svg>
                )}
              </div>
            )}
          </div>
          <div className="p-3 bg-studio-900/60 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Model: YOLOv12-VisionX (CSPDarknet)</span>
            <span>NMS IoU: {detection?.explainability.nms_iou_threshold ?? 0.5}</span>
          </div>
        </div>

        {/* Quadrant 3: SAM 2 Polygon Segmentation */}
        <div className="flex flex-col bg-studio-900/80 border border-purple-500/30 rounded-2xl overflow-hidden shadow-xl shadow-purple-950/20">
          <div className="px-4 py-3 bg-studio-850/80 border-b border-purple-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-bold text-purple-300">3. SAM 2 Foundation Masking</span>
            </div>
            {segmentation && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold">
                {segmentation.total_segments} Masks | {segmentation.execution_time_ms.toFixed(1)} ms
              </span>
            )}
          </div>
          <div className="relative flex-1 min-h-[300px] flex items-center justify-center p-4 bg-studio-950/60 overflow-hidden">
            {loadingSam ? (
              <div className="flex flex-col items-center gap-2 text-purple-400">
                <RefreshCw className="w-6 h-6 animate-spin" />
                <span className="text-xs font-mono">Running SAM 2 ViT-H attention...</span>
              </div>
            ) : (
              <div className="relative inline-block max-h-[320px] max-w-full">
                <img
                  src={asset.url}
                  alt="SAM 2 Segmentation"
                  className="max-h-[320px] max-w-full object-contain rounded-lg"
                />
                {segmentation && (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    {segmentation.masks.map((mask) => {
                      const pointsStr = mask.polygon
                        .map(([px, py]) => `${px * 100},${py * 100}`)
                        .join(' ');
                      return (
                        <polygon
                          key={mask.id}
                          points={pointsStr}
                          fill={`${mask.color}33`}
                          stroke={mask.color}
                          strokeWidth="2"
                          strokeDasharray="3 3"
                        />
                      );
                    })}
                  </svg>
                )}
              </div>
            )}
          </div>
          <div className="p-3 bg-studio-900/60 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <span>Model: Segment Anything 2 (ViT-H)</span>
            <span>Zero-Shot Spatial Masks</span>
          </div>
        </div>

        {/* Quadrant 4: OCR / Multimodal Gemini Vision */}
        <div className="flex flex-col bg-studio-900/80 border border-amber-500/30 rounded-2xl overflow-hidden shadow-xl shadow-amber-950/20">
          <div className="px-4 py-3 bg-studio-850/80 border-b border-amber-500/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Type className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold text-amber-300">
                4. {quadrant4Mode === 'ocr' ? 'PaddleOCR Text Extraction' : 'Gemini 2.0 Flash Vision'}
              </span>
            </div>
            <div className="flex items-center gap-1 bg-studio-950 p-0.5 rounded-lg border border-white/10">
              <button
                onClick={() => setQuadrant4Mode('ocr')}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                  quadrant4Mode === 'ocr' ? 'bg-amber-500/30 text-amber-300' : 'text-slate-400'
                }`}
              >
                OCR
              </button>
              <button
                onClick={() => setQuadrant4Mode('gemini')}
                className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                  quadrant4Mode === 'gemini' ? 'bg-emerald-500/30 text-emerald-300' : 'text-slate-400'
                }`}
              >
                Gemini LLM
              </button>
            </div>
          </div>
          <div className="relative flex-1 min-h-[300px] flex items-center justify-center p-4 bg-studio-950/60 overflow-hidden">
            {quadrant4Mode === 'ocr' ? (
              loadingOcr ? (
                <div className="flex flex-col items-center gap-2 text-amber-400">
                  <RefreshCw className="w-6 h-6 animate-spin" />
                  <span className="text-xs font-mono">Transcribing document text...</span>
                </div>
              ) : (
                <div className="relative inline-block max-h-[320px] max-w-full">
                  <img
                    src={asset.url}
                    alt="PaddleOCR"
                    className="max-h-[320px] max-w-full object-contain rounded-lg"
                  />
                  {ocr && (
                    <svg className="absolute inset-0 w-full h-full pointer-events-none">
                      {ocr.lines.map((l) => (
                        <rect
                          key={l.id}
                          x={`${(l.bbox[0] / asset.width) * 100}%`}
                          y={`${(l.bbox[1] / asset.height) * 100}%`}
                          width={`${((l.bbox[2] - l.bbox[0]) / asset.width) * 100}%`}
                          height={`${((l.bbox[3] - l.bbox[1]) / asset.height) * 100}%`}
                          fill="rgba(245, 158, 11, 0.2)"
                          stroke="#f59e0b"
                          strokeWidth="1.5"
                        />
                      ))}
                    </svg>
                  )}
                </div>
              )
            ) : (
              loadingGemini ? (
                <div className="flex flex-col items-center gap-2 text-emerald-400">
                  <RefreshCw className="w-6 h-6 animate-spin" />
                  <span className="text-xs font-mono">Prompting Gemini 2.0 Multimodal...</span>
                </div>
              ) : (
                <div className="p-4 w-full h-full flex flex-col justify-center text-xs space-y-3">
                  {caption ? (
                    <>
                      <div className="p-3 bg-studio-900 border border-emerald-500/20 rounded-xl space-y-1">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                          Scene Caption
                        </span>
                        <p className="text-slate-200 leading-relaxed">{caption.detailed_caption}</p>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {caption.tags.map((tag, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="text-center text-slate-500">
                      <span>Click 'Execute All 4 Models' to run Gemini Multimodal Vision analysis.</span>
                    </div>
                  )}
                </div>
              )
            )}
          </div>
          <div className="p-3 bg-studio-900/60 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              {quadrant4Mode === 'ocr'
                ? `Words: ${ocr?.total_words ?? 0} | Conf: ${((ocr?.average_confidence ?? 0) * 100).toFixed(0)}%`
                : `Gemini 2.0 Flash Vision Multimodal`}
            </span>
            <span>
              {quadrant4Mode === 'ocr'
                ? `${ocr?.execution_time_ms.toFixed(1) ?? 0} ms`
                : `${caption?.execution_time_ms.toFixed(1) ?? 0} ms`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
