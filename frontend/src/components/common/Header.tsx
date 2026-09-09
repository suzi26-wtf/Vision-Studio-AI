import React, { useState, useRef, useEffect } from 'react';
import {
  Eye,
  Play,
  Download,
  BarChart3,
  Layers,
  Sparkles,
  Sliders,
  CheckCircle2,
  Video,
  FileArchive,
  FileText,
  Image as ImageIcon,
  ChevronDown,
  FileSpreadsheet,
} from 'lucide-react';

export type StudioView = 'canvas' | 'compare' | 'batch' | 'benchmarks' | 'analytics';

interface HeaderProps {
  currentView: StudioView;
  onChangeView: (view: StudioView) => void;
  onRunFullPipeline: () => void;
  onOpenWebcam: () => void;
  onExportAnnotatedImage: () => void;
  onExportPdfReport: () => void;
  onExportCocoJson: () => void;
  onExportCsv: () => void;
  isRunning: boolean;
  activeImageName?: string;
  hasActiveImage: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onChangeView,
  onRunFullPipeline,
  onOpenWebcam,
  onExportAnnotatedImage,
  onExportPdfReport,
  onExportCocoJson,
  onExportCsv,
  isRunning,
  activeImageName,
  hasActiveImage,
}) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-14 bg-studio-900 border-b border-white/10 px-4 flex items-center justify-between select-none z-40 relative">
      {/* Brand & Project Identity */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-sm badge-glow">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white tracking-wide flex items-center gap-1.5">
              <span>VISION STUDIO AI</span>
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.2 bg-cyan-500/10 text-cyan-400 rounded border border-cyan-500/20">
                FLAGSHIP
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 hidden sm:block">
              Enterprise Vision Workspace • Detection, SAM 2, OCR & Multimodal
            </p>
          </div>
        </div>

        {activeImageName && (
          <div className="hidden xl:flex items-center gap-1.5 pl-3 border-l border-white/10 text-xs font-mono text-slate-400">
            <span>Asset:</span>
            <span className="text-white font-medium truncate max-w-xs">{activeImageName}</span>
          </div>
        )}
      </div>

      {/* Main View Navigation Selector */}
      <div className="flex items-center p-1 bg-studio-950 rounded-xl border border-white/10 overflow-x-auto">
        <button
          onClick={() => onChangeView('canvas')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
            currentView === 'canvas'
              ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
              : 'text-slate-400 hover:text-white hover:bg-studio-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Vision Canvas</span>
        </button>

        <button
          onClick={() => onChangeView('compare')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
            currentView === 'compare'
              ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
              : 'text-slate-400 hover:text-white hover:bg-studio-800'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>4-Way Compare</span>
        </button>

        <button
          onClick={() => onChangeView('batch')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
            currentView === 'batch'
              ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
              : 'text-slate-400 hover:text-white hover:bg-studio-800'
          }`}
        >
          <FileArchive className="w-3.5 h-3.5" />
          <span>Batch Engine</span>
        </button>

        <button
          onClick={() => onChangeView('benchmarks')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
            currentView === 'benchmarks'
              ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
              : 'text-slate-400 hover:text-white hover:bg-studio-800'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Benchmarks</span>
        </button>

        <button
          onClick={() => onChangeView('analytics')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
            currentView === 'analytics'
              ? 'bg-cyan-500 text-slate-950 shadow-sm font-bold'
              : 'text-slate-400 hover:text-white hover:bg-studio-800'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Analytics</span>
        </button>
      </div>

      {/* Header Actions */}
      <div className="flex items-center gap-2.5">
        {/* Live Webcam 30 FPS Button */}
        <button
          onClick={onOpenWebcam}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-bold transition-all active:scale-95 shadow-sm"
        >
          <Video className="w-3.5 h-3.5" />
          <span>Live 30 FPS</span>
        </button>

        {/* Run Pipeline Button */}
        <button
          onClick={onRunFullPipeline}
          disabled={isRunning || !hasActiveImage}
          className="px-3.5 py-1.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition-all disabled:opacity-50 active:scale-95"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>{isRunning ? 'Inferring...' : 'Run Pipeline'}</span>
        </button>

        {/* Export Suite Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            disabled={!hasActiveImage}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-studio-800 hover:bg-studio-750 text-slate-200 border border-white/10 text-xs font-medium rounded-xl transition-all disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>

          {showExportMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-studio-900 border border-white/15 rounded-xl shadow-2xl py-1 z-50 divide-y divide-white/5 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-3 py-2 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                Export Options
              </div>

              <button
                onClick={() => {
                  setShowExportMenu(false);
                  onExportAnnotatedImage();
                }}
                className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/10 flex items-center gap-2.5 transition-colors"
              >
                <ImageIcon className="w-4 h-4 text-cyan-400" />
                <div>
                  <p className="font-semibold text-white">Annotated Image</p>
                  <p className="text-[10px] text-slate-400">Burned-in bounding boxes PNG</p>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowExportMenu(false);
                  onExportPdfReport();
                }}
                className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/10 flex items-center gap-2.5 transition-colors"
              >
                <FileText className="w-4 h-4 text-rose-400" />
                <div>
                  <p className="font-semibold text-white">PDF Inspection Report</p>
                  <p className="text-[10px] text-slate-400">Executive inspection summary</p>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowExportMenu(false);
                  onExportCocoJson();
                }}
                className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/10 flex items-center gap-2.5 transition-colors"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <div>
                  <p className="font-semibold text-white">COCO Annotations JSON</p>
                  <p className="text-[10px] text-slate-400">Standard computer vision JSON</p>
                </div>
              </button>

              <button
                onClick={() => {
                  setShowExportMenu(false);
                  onExportCsv();
                }}
                className="w-full px-3 py-2 text-left text-xs text-slate-200 hover:bg-white/10 flex items-center gap-2.5 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                <div>
                  <p className="font-semibold text-white">Detections Table CSV</p>
                  <p className="text-[10px] text-slate-400">Spreadsheet table of objects</p>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
