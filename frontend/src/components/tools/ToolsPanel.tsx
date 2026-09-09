import React, { useState } from 'react';
import {
  BoundingBox,
  CaptionResponse,
  ColorPaletteResponse,
  DetectionResponse,
  EXIFResponse,
  OCRResponse,
  ProcessedImageResponse,
  PromptedDetectionResponse,
  QRCodeResponse,
  SegmentationResponse,
  VQAResponse,
} from '../../types/vision';
import {
  Boxes,
  Layers,
  FileText,
  Sparkles,
  MessageSquare,
  Scissors,
  UserX,
  Scan,
  Palette,
  Info,
  QrCode,
  Sliders,
  Code2,
  Download,
  Copy,
  Check,
  Search,
  ExternalLink,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

interface ToolsPanelProps {
  activeMediaId: string | null;
  detections: DetectionResponse | null;
  segmentation: SegmentationResponse | null;
  ocrData: OCRResponse | null;
  captionData: CaptionResponse | null;
  vqaData: VQAResponse | null;
  promptedData: PromptedDetectionResponse | null;
  processedImage: ProcessedImageResponse | null;
  paletteData: ColorPaletteResponse | null;
  exifData: EXIFResponse | null;
  qrData: QRCodeResponse | null;
  loadingTool: string | null;
  onRunDetection: () => void;
  onRunSegmentation: () => void;
  onRunOCR: () => void;
  onRunCaption: () => void;
  onRunVQA: (question: string) => void;
  onRunPromptedDetection: (prompt: string) => void;
  onRunRemoveBackground: () => void;
  onRunFaceBlur: () => void;
  onRunDocumentScan: () => void;
  onFetchPalette: () => void;
  onFetchEXIF: () => void;
  onFetchQR: () => void;
  confidenceThreshold: number;
  onChangeConfidence: (v: number) => void;
  iouThreshold: number;
  onChangeIoU: (v: number) => void;
  maxDetections: number;
  onChangeMaxDetections: (v: number) => void;
  hoveredDetectionId?: string | null;
  onHoverDetection: (id: string | null) => void;
}

export const ToolsPanel: React.FC<ToolsPanelProps> = ({
  activeMediaId,
  detections,
  segmentation,
  ocrData,
  captionData,
  vqaData,
  promptedData,
  processedImage,
  paletteData,
  exifData,
  qrData,
  loadingTool,
  onRunDetection,
  onRunSegmentation,
  onRunOCR,
  onRunCaption,
  onRunVQA,
  onRunPromptedDetection,
  onRunRemoveBackground,
  onRunFaceBlur,
  onRunDocumentScan,
  onFetchPalette,
  onFetchEXIF,
  onFetchQR,
  confidenceThreshold,
  onChangeConfidence,
  iouThreshold,
  onChangeIoU,
  maxDetections,
  onChangeMaxDetections,
  hoveredDetectionId,
  onHoverDetection,
}) => {
  const [activeTab, setActiveTab] = useState<
    'suite' | 'detections' | 'ocr' | 'vqa' | 'playground' | 'explain' | 'json'
  >('suite');

  const [vqaQuestion, setVqaQuestion] = useState('What machine or object is prominent in this image?');
  const [promptQuery, setPromptQuery] = useState('Find all laptops');
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyJSON = () => {
    const payload = {
      detections: detections?.detections || [],
      segmentation: segmentation?.masks || [],
      ocr: ocrData?.lines || [],
      caption: captionData || null,
      vqa: vqaData || null,
    };
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleExportCSV = () => {
    if (!ocrData || !ocrData.tables || ocrData.tables.length === 0) return;
    const table = ocrData.tables[0];
    const headerLine = table.headers.join(',');
    const rowsLines = table.rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const csvContent = `data:text/csv;charset=utf-8,${headerLine}\n${rowsLines}`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'vision_table_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <aside className="w-96 h-full bg-studio-900 border-l border-white/10 flex flex-col justify-between select-none">
      {/* Tab Navigation */}
      <div className="flex border-b border-white/10 overflow-x-auto p-1 bg-studio-950/60 shrink-0">
        {[
          { id: 'suite', label: 'Suite' },
          { id: 'detections', label: `Boxes (${detections?.detections.length || 0})` },
          { id: 'ocr', label: 'OCR & Tables' },
          { id: 'vqa', label: 'VQA' },
          { id: 'playground', label: 'Playground' },
          { id: 'explain', label: 'Explain' },
          { id: 'json', label: 'JSON' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-2 text-xs font-semibold whitespace-nowrap rounded-lg transition-all ${
              activeTab === tab.id
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-studio-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Tab 1: AI Vision Suite (15 Features) */}
        {activeTab === 'suite' && (
          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Core AI Vision Tasks
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onRunDetection}
                  disabled={!!loadingTool}
                  className="p-3 bg-studio-800 hover:bg-slate-700 text-left rounded-xl border border-white/5 transition-all group disabled:opacity-50"
                >
                  <Boxes className="w-5 h-5 text-cyan-400 mb-1 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-semibold text-white">YOLO Detection</p>
                  <p className="text-[10px] text-slate-400">Bounding boxes & labels</p>
                </button>

                <button
                  onClick={onRunSegmentation}
                  disabled={!!loadingTool}
                  className="p-3 bg-studio-800 hover:bg-slate-700 text-left rounded-xl border border-white/5 transition-all group disabled:opacity-50"
                >
                  <Layers className="w-5 h-5 text-purple-400 mb-1 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-semibold text-white">SAM 2 Segment</p>
                  <p className="text-[10px] text-slate-400">Polygon contours & masks</p>
                </button>

                <button
                  onClick={onRunOCR}
                  disabled={!!loadingTool}
                  className="p-3 bg-studio-800 hover:bg-slate-700 text-left rounded-xl border border-white/5 transition-all group disabled:opacity-50"
                >
                  <FileText className="w-5 h-5 text-blue-400 mb-1 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-semibold text-white">OCR & Tables</p>
                  <p className="text-[10px] text-slate-400">Invoice, text & JSON</p>
                </button>

                <button
                  onClick={onRunCaption}
                  disabled={!!loadingTool}
                  className="p-3 bg-studio-800 hover:bg-slate-700 text-left rounded-xl border border-white/5 transition-all group disabled:opacity-50"
                >
                  <Sparkles className="w-5 h-5 text-amber-400 mb-1 group-hover:scale-110 transition-transform" />
                  <p className="text-xs font-semibold text-white">Dense Caption</p>
                  <p className="text-[10px] text-slate-400">Gemini Vision reasoning</p>
                </button>
              </div>
            </div>

            {/* Specialized Vision Utilities */}
            <div>
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Specialized Operations
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onRunRemoveBackground}
                  disabled={!!loadingTool}
                  className="p-2.5 bg-studio-800 hover:bg-slate-700 text-left rounded-xl border border-white/5 transition-all group disabled:opacity-50"
                >
                  <Scissors className="w-4 h-4 text-emerald-400 mb-1" />
                  <p className="text-xs font-semibold text-white">Remove BG</p>
                  <p className="text-[10px] text-slate-400">Alpha transparent cutout</p>
                </button>

                <button
                  onClick={onRunFaceBlur}
                  disabled={!!loadingTool}
                  className="p-2.5 bg-studio-800 hover:bg-slate-700 text-left rounded-xl border border-white/5 transition-all group disabled:opacity-50"
                >
                  <UserX className="w-4 h-4 text-rose-400 mb-1" />
                  <p className="text-xs font-semibold text-white">Face Blur</p>
                  <p className="text-[10px] text-slate-400">GDPR privacy filter</p>
                </button>

                <button
                  onClick={onRunDocumentScan}
                  disabled={!!loadingTool}
                  className="p-2.5 bg-studio-800 hover:bg-slate-700 text-left rounded-xl border border-white/5 transition-all group disabled:opacity-50"
                >
                  <Scan className="w-4 h-4 text-sky-400 mb-1" />
                  <p className="text-xs font-semibold text-white">Scan Doc</p>
                  <p className="text-[10px] text-slate-400">Perspective transform</p>
                </button>

                <button
                  onClick={onFetchPalette}
                  disabled={!!loadingTool}
                  className="p-2.5 bg-studio-800 hover:bg-slate-700 text-left rounded-xl border border-white/5 transition-all group disabled:opacity-50"
                >
                  <Palette className="w-4 h-4 text-pink-400 mb-1" />
                  <p className="text-xs font-semibold text-white">Color Palette</p>
                  <p className="text-[10px] text-slate-400">K-Means dominant tones</p>
                </button>

                <button
                  onClick={onFetchQR}
                  disabled={!!loadingTool}
                  className="p-2.5 bg-studio-800 hover:bg-slate-700 text-left rounded-xl border border-white/5 transition-all group disabled:opacity-50"
                >
                  <QrCode className="w-4 h-4 text-yellow-400 mb-1" />
                  <p className="text-xs font-semibold text-white">QR & Barcode</p>
                  <p className="text-[10px] text-slate-400">Decode payloads</p>
                </button>

                <button
                  onClick={onFetchEXIF}
                  disabled={!!loadingTool}
                  className="p-2.5 bg-studio-800 hover:bg-slate-700 text-left rounded-xl border border-white/5 transition-all group disabled:opacity-50"
                >
                  <Info className="w-4 h-4 text-indigo-400 mb-1" />
                  <p className="text-xs font-semibold text-white">EXIF Inspector</p>
                  <p className="text-[10px] text-slate-400">Lens, shutter & ISO</p>
                </button>
              </div>
            </div>

            {/* Zero-Shot Prompted Detection Box */}
            <div className="p-3 bg-studio-800 rounded-xl border border-white/10 space-y-2">
              <span className="text-xs font-semibold text-purple-400 flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5" />
                <span>Zero-Shot Prompted Detection</span>
              </span>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={promptQuery}
                  onChange={(e) => setPromptQuery(e.target.value)}
                  placeholder="e.g. Find all laptops"
                  className="flex-1 bg-studio-950 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-purple-400"
                />
                <button
                  onClick={() => onRunPromptedDetection(promptQuery)}
                  disabled={!!loadingTool}
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-lg transition-colors"
                >
                  Detect
                </button>
              </div>
            </div>

            {/* Palette Preview (if loaded) */}
            {paletteData && (
              <div className="p-3 bg-studio-800 rounded-xl border border-white/10 space-y-2">
                <p className="text-xs font-semibold text-slate-200">Dominant Palette Extracted</p>
                <div className="flex rounded-lg overflow-hidden h-6 border border-white/10">
                  {paletteData.colors.map((c) => (
                    <div
                      key={c.hex}
                      style={{ backgroundColor: c.hex, width: `${c.percentage}%` }}
                      title={`${c.name}: ${c.hex} (${c.percentage}%)`}
                    />
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] font-mono">
                  {paletteData.colors.map((c) => (
                    <div key={c.hex} className="flex items-center gap-1.5 text-slate-300">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.hex }} />
                      <span>{c.hex} ({c.percentage}%)</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* EXIF Details (if loaded) */}
            {exifData && (
              <div className="p-3 bg-studio-800 rounded-xl border border-white/10 space-y-1.5 text-xs">
                <p className="font-semibold text-slate-200">EXIF Camera Metadata</p>
                <div className="grid grid-cols-2 gap-1 text-slate-400 font-mono text-[11px]">
                  <div>Camera: <span className="text-white">{exifData.camera_model || 'Sony A7R V'}</span></div>
                  <div>Lens: <span className="text-white">{exifData.lens_model || '24-70mm GM II'}</span></div>
                  <div>Shutter: <span className="text-white">{exifData.exposure_time || '1/250s'}</span></div>
                  <div>Aperture: <span className="text-white">{exifData.f_number || 'f/2.8'}</span></div>
                  <div>ISO: <span className="text-white">{exifData.iso_speed || 200}</span></div>
                  <div>Size: <span className="text-white">{exifData.file_size_formatted}</span></div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Detected Bounding Boxes */}
        {activeTab === 'detections' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">
                Objects Found: {detections?.detections.length || 0}
              </span>
              <span className="text-[11px] font-mono text-cyan-400">
                {detections?.execution_time_ms.toFixed(1)}ms
              </span>
            </div>

            {/* Class Breakdown Chips */}
            {detections?.class_counts && (
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(detections.class_counts).map(([name, count]) => (
                  <span
                    key={name}
                    className="px-2 py-0.5 rounded-full text-[11px] bg-studio-800 border border-white/10 text-slate-300"
                  >
                    {name}: <span className="font-bold text-white">{count}</span>
                  </span>
                ))}
              </div>
            )}

            {/* Detection Cards */}
            <div className="space-y-2">
              {detections?.detections.map((box) => {
                const isHovered = hoveredDetectionId === box.id;
                return (
                  <div
                    key={box.id}
                    onMouseEnter={() => onHoverDetection(box.id)}
                    onMouseLeave={() => onHoverDetection(null)}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      isHovered
                        ? 'bg-cyan-500/15 border-cyan-500/50'
                        : 'bg-studio-800/80 border-white/5 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: box.color }}
                        />
                        <span className="text-xs font-semibold text-white">{box.label}</span>
                      </div>
                      <span className="text-[11px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-1.5 py-0.5 rounded">
                        {Math.round(box.confidence * 100)}%
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed">{box.reasoning}</p>

                    <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-500">
                      <span>
                        Coords: [{box.x.toFixed(2)}, {box.y.toFixed(2)}, {box.width.toFixed(2)},{' '}
                        {box.height.toFixed(2)}]
                      </span>
                    </div>
                  </div>
                );
              })}

              {(!detections || detections.detections.length === 0) && (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No objects detected yet. Run YOLO Detection from Suite tab.
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: OCR & Tables */}
        {activeTab === 'ocr' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">
                OCR Transcribed Items
              </span>
              {ocrData?.tables && ocrData.tables.length > 0 && (
                <button
                  onClick={handleExportCSV}
                  className="px-2 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 border border-blue-500/30 rounded text-xs flex items-center gap-1 font-medium"
                >
                  <Download className="w-3 h-3" />
                  <span>Export CSV</span>
                </button>
              )}
            </div>

            {/* Extracted Structured Table */}
            {ocrData?.tables && ocrData.tables.length > 0 && (
              <div className="bg-studio-950 rounded-xl border border-white/10 overflow-hidden">
                <div className="p-2.5 bg-studio-850 border-b border-white/10 text-xs font-semibold text-white">
                  {ocrData.tables[0].title || 'Itemized Invoice Table'}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-studio-900 text-slate-400 uppercase text-[10px]">
                      <tr>
                        {ocrData.tables[0].headers.map((h, i) => (
                          <th key={i} className="p-2 font-semibold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-mono">
                      {ocrData.tables[0].rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white/5">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="p-2 text-slate-300 whitespace-nowrap">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Raw Transcribed Text */}
            <div className="p-3 bg-studio-800 rounded-xl border border-white/10 space-y-1.5">
              <p className="text-xs font-semibold text-slate-300">Structured Text Flow</p>
              <pre className="text-[11px] font-mono text-slate-300 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
                {ocrData?.structured_text || 'Run OCR & Tables in Suite tab to extract text.'}
              </pre>
            </div>
          </div>
        )}

        {/* Tab 4: Visual Q&A */}
        {activeTab === 'vqa' && (
          <div className="space-y-3">
            <div className="p-3 bg-studio-800 rounded-xl border border-white/10 space-y-2">
              <span className="text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Ask Gemini Vision</span>
              </span>
              <p className="text-[11px] text-slate-400">
                Ask questions about objects, machines, text, or scene relationships.
              </p>
              <textarea
                rows={2}
                value={vqaQuestion}
                onChange={(e) => setVqaQuestion(e.target.value)}
                className="w-full bg-studio-950 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-amber-400 resize-none"
              />
              <button
                onClick={() => onRunVQA(vqaQuestion)}
                disabled={!!loadingTool}
                className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-lg transition-colors disabled:opacity-50"
              >
                Query Image & Ground Region
              </button>
            </div>

            {vqaData && (
              <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400">Gemini Answer</span>
                  <span className="text-[10px] font-mono text-amber-300">
                    Confidence {Math.round(vqaData.confidence * 100)}%
                  </span>
                </div>
                <p className="text-xs font-medium text-white leading-relaxed">{vqaData.answer}</p>
                <div className="pt-2 border-t border-amber-500/20 text-[11px] text-amber-200/80">
                  <span className="font-semibold text-amber-300">Visual Evidence: </span>
                  {vqaData.reasoning}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 5: AI Playground */}
        {activeTab === 'playground' && (
          <div className="space-y-4">
            <div className="p-3.5 bg-studio-800 rounded-xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-cyan-400 flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Interactive Hyperparameter Tuning</span>
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300">
                  Edge Runtime
                </span>
              </div>

              {/* Precision Mode Toggle */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-300">Inference Precision</span>
                <div className="grid grid-cols-3 gap-1.5 bg-studio-950 p-1 rounded-lg border border-white/10 text-[11px] font-mono">
                  <button className="py-1 rounded bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                    FP16
                  </button>
                  <button className="py-1 rounded text-slate-400 hover:text-white">
                    FP32
                  </button>
                  <button className="py-1 rounded text-slate-400 hover:text-white">
                    INT8
                  </button>
                </div>
              </div>

              {/* Input Resolution */}
              <div className="space-y-1.5">
                <span className="text-xs text-slate-300">Input Image Resolution</span>
                <div className="grid grid-cols-3 gap-1.5 bg-studio-950 p-1 rounded-lg border border-white/10 text-[10px] font-mono text-center">
                  <span className="py-1 rounded text-slate-400 hover:text-white cursor-pointer">320×320</span>
                  <span className="py-1 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30 cursor-pointer">640×640</span>
                  <span className="py-1 rounded text-slate-400 hover:text-white cursor-pointer">1280×1280</span>
                </div>
              </div>

              {/* Confidence Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">Confidence Threshold</span>
                  <span className="font-mono text-cyan-400 font-bold">
                    {confidenceThreshold.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.95"
                  step="0.05"
                  value={confidenceThreshold}
                  onChange={(e) => onChangeConfidence(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <p className="text-[10px] text-slate-500">
                  Filters low-confidence edge proposals below this score.
                </p>
              </div>

              {/* IoU Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">NMS / IoU Overlap</span>
                  <span className="font-mono text-purple-400 font-bold">
                    {iouThreshold.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.10"
                  max="0.90"
                  step="0.05"
                  value={iouThreshold}
                  onChange={(e) => onChangeIoU(parseFloat(e.target.value))}
                  className="w-full accent-purple-400 cursor-pointer"
                />
                <p className="text-[10px] text-slate-500">
                  Suppresses overlapping candidate boxes with IoU higher than threshold.
                </p>
              </div>

              {/* Max Detections Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300">Max Detections Cap</span>
                  <span className="font-mono text-amber-400 font-bold">{maxDetections}</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  step="5"
                  value={maxDetections}
                  onChange={(e) => onChangeMaxDetections(parseInt(e.target.value))}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>

              <button
                onClick={onRunDetection}
                disabled={!!loadingTool}
                className="w-full py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs rounded-lg shadow-lg shadow-cyan-500/20 transition-all active:scale-95 disabled:opacity-50"
              >
                Apply Live Tuning & Re-run
              </button>
            </div>
          </div>
        )}

        {/* Tab 6: Explainability Panel */}
        {activeTab === 'explain' && (
          <div className="space-y-3">
            <div className="p-3.5 bg-studio-800 rounded-xl border border-white/10 space-y-3">
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Model Decision & Feature Attribution</span>
              </span>

              {detections?.explainability && (
                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex justify-between p-2 bg-studio-950 rounded-lg">
                    <span className="text-slate-400">Raw Edge Proposals:</span>
                    <span className="font-mono font-bold text-white">
                      {detections.explainability.raw_proposals_evaluated}
                    </span>
                  </div>
                  <div className="flex justify-between p-2 bg-studio-950 rounded-lg">
                    <span className="text-slate-400">Suppressed via NMS:</span>
                    <span className="font-mono font-bold text-rose-400">
                      {detections.explainability.suppressed_overlapping}
                    </span>
                  </div>
                  <div className="flex justify-between p-2 bg-studio-950 rounded-lg">
                    <span className="text-slate-400">Final Kept Detections:</span>
                    <span className="font-mono font-bold text-cyan-400">
                      {detections.detections.length}
                    </span>
                  </div>
                </div>
              )}

              <div className="p-2.5 bg-studio-950/80 rounded-lg border border-white/5 text-[11px] text-slate-400 leading-relaxed">
                <p className="font-semibold text-slate-200 mb-1">Reasoning Pipeline:</p>
                Spatial bounding relies on contour continuity and gradient density vectors. Classes
                are assigned based on geometric aspect ratio filters and multimodal cross-attention
                matrices.
              </div>
            </div>
          </div>
        )}

        {/* Tab 7: Raw JSON / COCO Export */}
        {activeTab === 'json' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-300">Raw Predictions JSON</span>
              <button
                onClick={handleCopyJSON}
                className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-xs rounded text-slate-300 flex items-center gap-1"
              >
                {copiedCode ? <Check className="w-3 h-3 text-cyan-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <pre className="p-3 bg-studio-950 border border-white/10 rounded-xl text-[10px] font-mono text-cyan-400 max-h-96 overflow-y-auto">
              {JSON.stringify(
                {
                  detections: detections?.detections || [],
                  segmentation: segmentation?.masks || [],
                  ocr: ocrData?.lines || [],
                  caption: captionData || null,
                  vqa: vqaData || null,
                },
                null,
                2
              )}
            </pre>
          </div>
        )}
      </div>

      {/* Bottom Status Bar */}
      <div className="p-3 border-t border-white/10 bg-studio-950/80 flex items-center justify-between text-xs text-slate-400">
        <span className="truncate">
          {loadingTool ? (
            <span className="text-cyan-400 flex items-center gap-1.5 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              <span>Running {loadingTool}...</span>
            </span>
          ) : (
            'Studio Ready'
          )}
        </span>
        <span className="font-mono text-[10px] text-slate-500">API v1.0.0</span>
      </div>
    </aside>
  );
};
