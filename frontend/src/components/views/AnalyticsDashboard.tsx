import React from 'react';
import { AnalyticsDashboardResponse } from '../../types/vision';
import {
  BarChart3,
  TrendingUp,
  Boxes,
  FileText,
  Clock,
  CheckCircle2,
  Cpu,
  Layers,
} from 'lucide-react';

interface AnalyticsDashboardProps {
  data: AnalyticsDashboardResponse | null;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ data }) => {
  const stats = data || {
    total_images_processed: 19110,
    total_objects_detected: 48290,
    total_ocr_words_read: 94820,
    avg_pipeline_latency_ms: 48.2,
    ocr_accuracy_percentage: 98.6,
    gpu_utilization_simulated: 73.4,
    class_distribution: [
      { label: 'Car / Vehicle', count: 428, color: '#06b6d4' },
      { label: 'Person / Pedestrian', count: 312, color: '#3b82f6' },
      { label: 'Laptop / Keyboard', count: 189, color: '#10b981' },
      { label: 'Traffic Signal', count: 94, color: '#f59e0b' },
      { label: 'Robotic Arm', count: 82, color: '#ef4444' },
      { label: 'Invoice Line Items', count: 1450, color: '#8b5cf6' },
    ],
    task_latency_breakdown: [
      { task: 'YOLOv12 Detection', avg_ms: 38.6, p95_ms: 52.0 },
      { task: 'SAM 2 Segmentation', avg_ms: 64.2, p95_ms: 88.5 },
      { task: 'PaddleOCR & Tables', avg_ms: 45.2, p95_ms: 62.0 },
      { task: 'Gemini 2.0 Flash Captioning', avg_ms: 185.0, p95_ms: 240.0 },
      { task: 'Visual Q&A Grounding', avg_ms: 210.0, p95_ms: 280.0 },
    ],
    daily_trend: [
      { day: 'Mon', inferences: 1420, avg_latency: 48.2 },
      { day: 'Tue', inferences: 1890, avg_latency: 46.1 },
      { day: 'Wed', inferences: 2450, avg_latency: 44.5 },
      { day: 'Thu', inferences: 3120, avg_latency: 45.0 },
      { day: 'Fri', inferences: 3980, avg_latency: 43.8 },
      { day: 'Sat', inferences: 2840, avg_latency: 42.9 },
      { day: 'Sun', inferences: 3410, avg_latency: 41.5 },
    ],
  };

  return (
    <div className="w-full h-full p-8 overflow-y-auto bg-studio-950 space-y-8 select-none">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          <span>Vision Studio Analytics & Operations Hub</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Real-time metrics, classification frequency distributions, and pipeline throughput telemetry.
        </p>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="p-4 bg-studio-900 border border-white/10 rounded-2xl">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
            <span>Images Processed</span>
          </span>
          <p className="text-2xl font-bold text-white mt-1">
            {stats.total_images_processed.toLocaleString()}
          </p>
          <span className="text-[10px] text-emerald-400 font-medium">↑ 18.4% this week</span>
        </div>

        <div className="p-4 bg-studio-900 border border-white/10 rounded-2xl">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Boxes className="w-3.5 h-3.5 text-purple-400" />
            <span>Objects Found</span>
          </span>
          <p className="text-2xl font-bold text-white mt-1">
            {stats.total_objects_detected.toLocaleString()}
          </p>
          <span className="text-[10px] text-cyan-400 font-medium">2.5 obj / image</span>
        </div>

        <div className="p-4 bg-studio-900 border border-white/10 rounded-2xl">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-blue-400" />
            <span>Words Read (OCR)</span>
          </span>
          <p className="text-2xl font-bold text-white mt-1">
            {stats.total_ocr_words_read.toLocaleString()}
          </p>
          <span className="text-[10px] text-blue-400 font-medium">Paddle + Gemini</span>
        </div>

        <div className="p-4 bg-studio-900 border border-white/10 rounded-2xl">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Avg Pipeline Latency</span>
          </span>
          <p className="text-2xl font-bold text-white mt-1">
            {stats.avg_pipeline_latency_ms.toFixed(1)} ms
          </p>
          <span className="text-[10px] text-emerald-400 font-medium">Sub-50ms target</span>
        </div>

        <div className="p-4 bg-studio-900 border border-white/10 rounded-2xl">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>OCR Accuracy</span>
          </span>
          <p className="text-2xl font-bold text-white mt-1">
            {stats.ocr_accuracy_percentage}%
          </p>
          <span className="text-[10px] text-emerald-400 font-medium">Character level</span>
        </div>

        <div className="p-4 bg-studio-900 border border-white/10 rounded-2xl">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-rose-400" />
            <span>GPU Load Sim</span>
          </span>
          <p className="text-2xl font-bold text-white mt-1">
            {stats.gpu_utilization_simulated}%
          </p>
          <span className="text-[10px] text-slate-400 font-medium">NVIDIA CUDA Ready</span>
        </div>
      </div>

      {/* Class Distribution & Task Latency Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Class Frequency Distribution */}
        <div className="p-6 bg-studio-900 border border-white/10 rounded-2xl space-y-4 shadow-xl">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Boxes className="w-4 h-4 text-cyan-400" />
            <span>Object Class Frequency Distribution</span>
          </h3>

          <div className="space-y-3">
            {stats.class_distribution.map((item) => {
              const maxCount = 1500;
              const pct = Math.min(100, Math.round((item.count / maxCount) * 100));
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-medium">{item.label}</span>
                    <span className="text-white font-mono font-bold">
                      {item.count.toLocaleString()} detections
                    </span>
                  </div>
                  <div className="w-full h-2 bg-studio-950 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Task Latency Breakdown */}
        <div className="p-6 bg-studio-900 border border-white/10 rounded-2xl space-y-4 shadow-xl">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Pipeline Task Latency (P50 vs P95)</span>
          </h3>

          <div className="space-y-3">
            {stats.task_latency_breakdown.map((task) => (
              <div
                key={task.task}
                className="p-3 bg-studio-950 rounded-xl border border-white/5 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-white">{task.task}</p>
                  <p className="text-[10px] text-slate-400">P95 Worst-case: {task.p95_ms} ms</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold font-mono text-cyan-400">{task.avg_ms} ms</span>
                  <p className="text-[10px] text-emerald-400">Mean runtime</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 7-Day Ingestion Volume */}
      <div className="p-6 bg-studio-900 border border-white/10 rounded-2xl space-y-4 shadow-xl">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          <span>7-Day Vision Inference Volume</span>
        </h3>

        <div className="grid grid-cols-7 gap-3 pt-4">
          {stats.daily_trend.map((d) => (
            <div key={d.day} className="text-center space-y-2">
              <div className="h-32 bg-studio-950 rounded-xl flex items-end p-2 border border-white/5">
                <div
                  className="w-full bg-cyan-500/80 hover:bg-cyan-400 rounded-lg transition-all"
                  style={{ height: `${(d.inferences / 4000) * 100}%` }}
                  title={`${d.inferences} inferences, avg ${d.avg_latency}ms`}
                />
              </div>
              <p className="text-xs font-medium text-slate-300">{d.day}</p>
              <p className="text-[10px] font-mono text-cyan-400 font-bold">{d.inferences}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
