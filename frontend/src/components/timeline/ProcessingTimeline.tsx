import React, { useState } from 'react';
import { PipelineTraceResponse } from '../../types/vision';
import { VisionPipelineGraph } from './VisionPipelineGraph';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  Terminal,
  Copy,
  Check,
  Zap,
} from 'lucide-react';

interface ProcessingTimelineProps {
  trace: PipelineTraceResponse | null;
  isOpen: boolean;
  onToggleOpen: () => void;
}

export const ProcessingTimeline: React.FC<ProcessingTimelineProps> = ({
  trace,
  isOpen,
  onToggleOpen,
}) => {
  const [copiedLogs, setCopiedLogs] = useState(false);
  const [activeTab, setActiveTab] = useState<'cards' | 'graph'>('cards');

  const handleCopyLogs = () => {
    if (!trace?.logs) return;
    navigator.clipboard.writeText(trace.logs.join('\n'));
    setCopiedLogs(true);
    setTimeout(() => setCopiedLogs(false), 2000);
  };

  const stages = trace?.stages || [
    {
      stage_name: 'Upload & Ingestion',
      stage_index: 1,
      duration_ms: 6.2,
      status: 'completed',
      details: 'Decoded JPEG/PNG bytes, validated buffer & MIME headers',
      memory_mb: 120.4,
    },
    {
      stage_name: 'Resize & Normalization',
      stage_index: 2,
      duration_ms: 12.8,
      status: 'completed',
      details: 'Affine transform to 640x640, float32 normalization [0, 1]',
      memory_mb: 128.2,
    },
    {
      stage_name: 'Model Inference Engine',
      stage_index: 3,
      duration_ms: 38.6,
      status: 'completed',
      details: 'YOLOv12 / Gemini Vision forward pass executed',
      memory_mb: 145.0,
    },
    {
      stage_name: 'NMS & Suppression',
      stage_index: 4,
      duration_ms: 8.4,
      status: 'completed',
      details: 'Non-Maximum Suppression at IoU=0.50, suppressed overlapping candidates',
      memory_mb: 148.5,
    },
    {
      stage_name: 'Layer Synthesis & Render',
      stage_index: 5,
      duration_ms: 4.2,
      status: 'completed',
      details: 'SVG overlays, bounding cards & heatmap textures compiled',
      memory_mb: 152.0,
    },
  ];

  const totalTime = trace?.total_latency_ms || 70.2;

  return (
    <div className="w-full bg-studio-900 border-t border-white/10 select-none z-30 transition-all duration-300">
      {/* Header Bar */}
      <div
        onClick={onToggleOpen}
        className="px-4 py-2.5 flex items-center justify-between cursor-pointer hover:bg-studio-850 transition-colors border-b border-white/5"
      >
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
            <Activity className="w-4 h-4" />
            <span>Processing Pipeline Timeline & Telemetry</span>
          </span>
          <span className="text-[11px] font-mono text-slate-400 bg-studio-950 px-2 py-0.5 rounded border border-white/5 flex items-center gap-1">
            <Clock className="w-3 h-3 text-cyan-400" />
            <span>Total Latency: <strong className="text-white">{totalTime.toFixed(1)}ms</strong></span>
          </span>
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
            <Zap className="w-3 h-3 text-emerald-400" />
            <span>Device: {trace?.device || 'CPU (SIMD Accelerated)'}</span>
          </span>
        </div>

        <button className="text-slate-400 hover:text-white p-1 rounded-lg">
          {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
        </button>
      </div>

      {/* Expanded Content Body */}
      {isOpen && (
        <div className="p-4 space-y-4 max-h-[480px] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('cards')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  activeTab === 'cards'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Telemetry Stages & Logs
              </button>
              <button
                onClick={() => setActiveTab('graph')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                  activeTab === 'graph'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Interactive Architecture Graph
              </button>
            </div>
          </div>

          {activeTab === 'graph' ? (
            <VisionPipelineGraph />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Stage Cards (2 cols on large screen) */}
          <div className="lg:col-span-2 space-y-2">
            <div className="grid grid-cols-5 gap-2">
              {stages.map((stage) => (
                <div
                  key={stage.stage_index}
                  className="p-2.5 bg-studio-950 rounded-xl border border-white/10 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-cyan-400 font-mono">
                        0{stage.stage_index}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {stage.duration_ms.toFixed(1)}ms
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-white truncate">{stage.stage_name}</p>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-tight">
                      {stage.details}
                    </p>
                  </div>

                  <div className="mt-2 pt-1 border-t border-white/5 flex items-center justify-between text-[9px] font-mono text-slate-500">
                    <span>Mem: {stage.memory_mb.toFixed(0)}MB</span>
                    <span className="text-emerald-400">OK</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Pipeline Progress Bar */}
            <div className="w-full h-1.5 bg-studio-950 rounded-full overflow-hidden flex">
              <div className="bg-cyan-500 w-[12%]" title="Upload 12%" />
              <div className="bg-blue-500 w-[20%]" title="Resize 20%" />
              <div className="bg-purple-500 w-[45%]" title="Inference 45%" />
              <div className="bg-amber-500 w-[15%]" title="NMS 15%" />
              <div className="bg-emerald-500 w-[8%]" title="Render 8%" />
            </div>
          </div>

          {/* Console Debug Logs Box */}
          <div className="bg-studio-950 rounded-xl border border-white/10 p-3 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                <span>Execution Trace Logs</span>
              </span>
              <button
                onClick={handleCopyLogs}
                className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
              >
                {copiedLogs ? <Check className="w-3 h-3 text-cyan-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedLogs ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <pre className="text-[10px] font-mono text-slate-400 overflow-y-auto max-h-32 space-y-0.5 whitespace-pre-wrap leading-relaxed">
              {trace?.logs && trace.logs.length > 0
                ? trace.logs.map((log, idx) => <div key={idx}>{log}</div>)
                : (
                  <>
                    <div>[0000.0ms] Initialized pipeline for media asset</div>
                    <div>[0006.2ms] Decoded RGB buffer (800x600)</div>
                    <div>[0019.0ms] Normalized tensor into memory</div>
                    <div>[0057.6ms] Model inference forward pass complete</div>
                    <div>[0066.0ms] NMS filtering complete</div>
                    <div>[0070.2ms] Pipeline completed successfully</div>
                  </>
                )}
            </pre>
          </div>
        </div>
          )}
        </div>
      )}
    </div>
  );
};
