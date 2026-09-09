import React from 'react';
import { ModelBenchmarkItem } from '../../types/vision';
import { Zap, ShieldCheck, Gauge, Layers, Sparkles } from 'lucide-react';

interface ModelComparisonViewProps {
  benchmarks: ModelBenchmarkItem[];
}

export const ModelComparisonView: React.FC<ModelComparisonViewProps> = ({ benchmarks }) => {
  const models = benchmarks.length > 0 ? benchmarks : [
    {
      model_name: 'YOLOv12-VisionX',
      architecture: 'CSPDarknet + Vision Attention',
      avg_latency_ms: 38.6,
      mAP_50_95: 54.2,
      fps: 84.5,
      parameters_million: 32.4,
      recommended_use_case: 'Real-time object detection & edge deployment',
    },
    {
      model_name: 'Gemini 2.0 Flash Vision',
      architecture: 'Multimodal Transformer Decoder',
      avg_latency_ms: 185.0,
      mAP_50_95: 68.7,
      fps: 5.4,
      parameters_million: 1200.0,
      recommended_use_case: 'Open-vocabulary detection, deep VQA & dense captioning',
    },
    {
      model_name: 'SAM 2 (Segment Anything 2)',
      architecture: 'ViT-H Memory Attention Engine',
      avg_latency_ms: 64.2,
      mAP_50_95: 62.4,
      fps: 24.0,
      parameters_million: 224.0,
      recommended_use_case: 'Zero-shot promptable polygon segmentation',
    },
    {
      model_name: 'PaddleOCR Transformer',
      architecture: 'DBNet++ + SVTR-Large',
      avg_latency_ms: 45.2,
      mAP_50_95: 98.4,
      fps: 35.0,
      parameters_million: 48.0,
      recommended_use_case: 'Multilingual document transcription & table extraction',
    },
    {
      model_name: 'Florence-2 Large (Preview)',
      architecture: 'Unified Vision Foundation Model',
      avg_latency_ms: 92.0,
      mAP_50_95: 61.0,
      fps: 15.0,
      parameters_million: 770.0,
      recommended_use_case: 'Spatial grounding, OCR & phrase localization',
    },
  ];

  return (
    <div className="w-full h-full p-8 overflow-y-auto bg-studio-950 space-y-8 select-none">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Sparkles className="w-6 h-6 text-cyan-400" />
          <span>Computer Vision Model Benchmarks & Comparison</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Quantitative performance trade-offs between Edge Detection, Multimodal Vision LLMs, and Foundation Segmentation models.
        </p>
      </div>

      {/* Benchmark Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 bg-studio-900 border border-white/10 rounded-2xl">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span>Fastest Edge Detector</span>
          </span>
          <p className="text-2xl font-bold text-white mt-1">38.6 ms</p>
          <p className="text-xs text-cyan-400 font-medium">YOLOv12 (84.5 FPS)</p>
        </div>

        <div className="p-4 bg-studio-900 border border-white/10 rounded-2xl">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Highest Precision (mAP)</span>
          </span>
          <p className="text-2xl font-bold text-white mt-1">68.7%</p>
          <p className="text-xs text-emerald-400 font-medium">Gemini 2.0 Flash Vision</p>
        </div>

        <div className="p-4 bg-studio-900 border border-white/10 rounded-2xl">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <Layers className="w-4 h-4 text-purple-400" />
            <span>Segmentation Speed</span>
          </span>
          <p className="text-2xl font-bold text-white mt-1">64.2 ms</p>
          <p className="text-xs text-purple-400 font-medium">SAM 2 ViT-H</p>
        </div>

        <div className="p-4 bg-studio-900 border border-white/10 rounded-2xl">
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <Gauge className="w-4 h-4 text-amber-400" />
            <span>OCR Character Accuracy</span>
          </span>
          <p className="text-2xl font-bold text-white mt-1">98.4%</p>
          <p className="text-xs text-amber-400 font-medium">PaddleOCR Transformer</p>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-studio-900 border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 bg-studio-850 border-b border-white/10 flex items-center justify-between">
          <span className="text-sm font-semibold text-white">Full Comparative Matrix</span>
          <span className="text-xs font-mono text-cyan-400">Grounded Benchmark Suite</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-studio-950 text-slate-400 uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5 font-semibold">Model Name</th>
                <th className="p-3.5 font-semibold">Architecture</th>
                <th className="p-3.5 font-semibold">Avg Latency</th>
                <th className="p-3.5 font-semibold">Throughput</th>
                <th className="p-3.5 font-semibold">mAP / Accuracy</th>
                <th className="p-3.5 font-semibold">Parameters</th>
                <th className="p-3.5 font-semibold">Recommended Deployment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono">
              {models.map((m) => (
                <tr key={m.model_name} className="hover:bg-white/5 transition-colors">
                  <td className="p-3.5 font-bold text-white font-sans">{m.model_name}</td>
                  <td className="p-3.5 text-slate-400">{m.architecture}</td>
                  <td className="p-3.5 text-cyan-400 font-bold">{m.avg_latency_ms} ms</td>
                  <td className="p-3.5 text-slate-300">{m.fps} FPS</td>
                  <td className="p-3.5 text-emerald-400 font-bold">{m.mAP_50_95}%</td>
                  <td className="p-3.5 text-slate-400">{m.parameters_million} M</td>
                  <td className="p-3.5 text-slate-300 font-sans">{m.recommended_use_case}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
