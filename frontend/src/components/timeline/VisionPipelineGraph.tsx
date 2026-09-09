import React, { useState } from 'react';
import {
  Layers,
  ArrowRight,
  Cpu,
  Zap,
  Filter,
  Eye,
  CheckCircle,
  Sparkles,
  Info,
  ChevronRight,
} from 'lucide-react';

interface PipelineNode {
  id: string;
  name: string;
  type: string;
  tensorShape: string;
  durationMs: number;
  memoryMb: number;
  description: string;
  color: string;
  details: {
    operation: string;
    kernel: string;
    precision: string;
    throughput: string;
  };
}

const PIPELINE_NODES: PipelineNode[] = [
  {
    id: 'input',
    name: 'Media Ingestion',
    type: 'I/O Stage',
    tensorShape: 'Raw RGB (H, W, 3)',
    durationMs: 4.8,
    memoryMb: 112,
    description: 'Decodes JPEG/PNG byte stream into uncompressed uint8 pixel array with color space verification.',
    color: '#06b6d4', // cyan
    details: {
      operation: 'cv2.imdecode(NVJPEG)',
      kernel: 'SIMD AVX2',
      precision: 'uint8 [0..255]',
      throughput: '210 MB/s',
    },
  },
  {
    id: 'preprocess',
    name: 'Letterbox & Normalize',
    type: 'Tensor Transform',
    tensorShape: '(1, 3, 640, 640)',
    durationMs: 11.4,
    memoryMb: 128,
    description: 'Preserves aspect ratio with letterbox padding, converts RGB to float32 and scales intensities to [0, 1].',
    color: '#3b82f6', // blue
    details: {
      operation: 'Affine warp + Standardize',
      kernel: 'Bilinear Interpolation',
      precision: 'float32 [0.0..1.0]',
      throughput: '87 FPS',
    },
  },
  {
    id: 'backbone',
    name: 'YOLOv12 Attention Core',
    type: 'Deep Neural Network',
    tensorShape: '(1, 84, 8400)',
    durationMs: 38.2,
    memoryMb: 154,
    description: 'Multi-scale CSPDarknet feature pyramid network with spatial attention and cross-stage partial blocks.',
    color: '#8b5cf6', // purple
    details: {
      operation: 'Conv2d + MultiHeadAttention',
      kernel: 'cuDNN v9.1 / ONNX Runtime',
      precision: 'FP16 Half Precision',
      throughput: '84.5 FPS',
    },
  },
  {
    id: 'nms',
    name: 'NMS Suppressor Head',
    type: 'Post-Processing',
    tensorShape: '(N, 6) [x, y, w, h, conf, cls]',
    durationMs: 6.5,
    memoryMb: 156,
    description: 'Greedy Non-Maximum Suppression suppresses overlapping anchor proposals with IoU threshold 0.50.',
    color: '#f59e0b', // amber
    details: {
      operation: 'Vectorized Fast-NMS',
      kernel: 'CUDA / C++ Cython Head',
      precision: 'float32',
      throughput: '340k boxes/s',
    },
  },
  {
    id: 'render',
    name: 'Layer Synthesis & Render',
    type: 'Visual Synthesis',
    tensorShape: 'SVG Overlays + COCO JSON',
    durationMs: 3.2,
    memoryMb: 158,
    description: 'Compiles normalized coordinates to SVG viewport, confidence heatmap texture, and structured metadata.',
    color: '#10b981', // emerald
    details: {
      operation: 'WebGL/Canvas 2D Blend',
      kernel: 'Hardware GPU Compositor',
      precision: 'RGB24',
      throughput: '120 FPS',
    },
  },
];

export const VisionPipelineGraph: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<PipelineNode>(PIPELINE_NODES[2]); // default to YOLO

  return (
    <div className="w-full bg-studio-950 p-6 rounded-2xl border border-white/10 space-y-6 select-none shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">Interactive Vision Architecture Pipeline</h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Click on any pipeline node to inspect internal tensor shapes, memory allocations, and kernel acceleration.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-2.5 py-1 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            Total Pipeline: 64.1 ms
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
            Peak RAM: 158 MB
          </span>
        </div>
      </div>

      {/* Node Flow Diagram */}
      <div className="relative overflow-x-auto pb-4">
        <div className="flex items-center justify-between min-w-[760px] gap-2 relative">
          {/* Background Connecting Line */}
          <div className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-0.5 bg-gradient-to-r from-cyan-500 via-purple-500 to-emerald-500 opacity-30 z-0" />

          {PIPELINE_NODES.map((node, index) => {
            const isSelected = selectedNode.id === node.id;
            return (
              <React.Fragment key={node.id}>
                <div
                  onClick={() => setSelectedNode(node)}
                  className={`relative z-10 cursor-pointer p-4 rounded-xl border transition-all duration-300 flex flex-col items-center text-center w-36 ${
                    isSelected
                      ? 'bg-studio-850 border-cyan-400 shadow-lg shadow-cyan-500/20 scale-105'
                      : 'bg-studio-900/90 border-white/10 hover:border-white/30 hover:bg-studio-850'
                  }`}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center mb-2 font-mono text-xs font-bold shadow-inner"
                    style={{
                      backgroundColor: `${node.color}22`,
                      color: node.color,
                      border: `1px solid ${node.color}66`,
                    }}
                  >
                    0{index + 1}
                  </div>
                  <h4 className="text-xs font-bold text-white line-clamp-1">{node.name}</h4>
                  <span className="text-[10px] text-slate-400 font-mono mt-1">
                    {node.durationMs.toFixed(1)} ms
                  </span>
                  <span
                    className="mt-2 text-[9px] px-1.5 py-0.5 rounded font-mono truncate max-w-full"
                    style={{
                      backgroundColor: `${node.color}15`,
                      color: node.color,
                    }}
                  >
                    {node.type}
                  </span>
                </div>

                {index < PIPELINE_NODES.length - 1 && (
                  <div className="relative z-10 flex-shrink-0 text-slate-600">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Selected Node Deep-Dive Card */}
      <div className="bg-studio-900 border border-white/10 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center gap-3">
            <span
              className="w-3 h-3 rounded-full animate-ping"
              style={{ backgroundColor: selectedNode.color }}
            />
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <span>{selectedNode.name}</span>
              <span className="text-xs font-mono text-slate-400 font-normal">
                ({selectedNode.type})
              </span>
            </h4>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {selectedNode.description}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/5 text-[11px] font-mono">
            <div>
              <span className="text-slate-500 block text-[10px]">OPERATOR</span>
              <span className="text-white font-medium">{selectedNode.details.operation}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">KERNEL</span>
              <span className="text-cyan-400 font-medium">{selectedNode.details.kernel}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">PRECISION</span>
              <span className="text-purple-400 font-medium">{selectedNode.details.precision}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px]">THROUGHPUT</span>
              <span className="text-emerald-400 font-medium">{selectedNode.details.throughput}</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-studio-950 rounded-lg border border-white/10 space-y-2 text-xs font-mono">
          <div className="flex items-center justify-between text-slate-400">
            <span>Tensor Shape:</span>
            <span className="text-cyan-400 font-bold">{selectedNode.tensorShape}</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Latency:</span>
            <span className="text-white font-bold">{selectedNode.durationMs} ms</span>
          </div>
          <div className="flex items-center justify-between text-slate-400">
            <span>Memory Resident:</span>
            <span className="text-purple-400 font-bold">{selectedNode.memoryMb} MB</span>
          </div>
          <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-white/5">
            <span>State:</span>
            <span className="text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle className="w-3 h-3" /> Ready
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
