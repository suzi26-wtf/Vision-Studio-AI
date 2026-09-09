import React, { useRef, useState } from 'react';
import { MediaAsset } from '../../types/vision';
import {
  UploadCloud,
  Camera,
  Image as ImageIcon,
  CheckCircle2,
  Cpu,
  Sparkles,
  Link,
  Layers,
  FolderOpen,
} from 'lucide-react';

interface AssetSidebarProps {
  samples: MediaAsset[];
  userUploads: MediaAsset[];
  activeAsset: MediaAsset | null;
  onSelectAsset: (asset: MediaAsset) => void;
  onUploadFile: (file: File) => void;
  onOpenWebcam: () => void;
  activeModel: string;
  onChangeModel: (model: string) => void;
}

export const AssetSidebar: React.FC<AssetSidebarProps> = ({
  samples,
  userUploads,
  activeAsset,
  onSelectAsset,
  onUploadFile,
  onOpenWebcam,
  activeModel,
  onChangeModel,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUploadFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onUploadFile(e.target.files[0]);
    }
  };

  return (
    <aside className="w-72 h-full bg-studio-900 border-r border-white/10 flex flex-col justify-between select-none">
      {/* Top Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FolderOpen className="w-3.5 h-3.5 text-cyan-400" />
            <span>Asset Explorer</span>
          </span>
          <span className="text-[11px] font-mono bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-500/20">
            {samples.length + userUploads.length} Assets
          </span>
        </div>

        {/* Drag & Drop Upload Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-3.5 text-center cursor-pointer transition-all duration-200 ${
            isDragging
              ? 'border-cyan-400 bg-cyan-500/10 scale-[0.99]'
              : 'border-white/10 hover:border-cyan-500/40 hover:bg-studio-850'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <UploadCloud className="w-6 h-6 mx-auto mb-1.5 text-cyan-400" />
          <p className="text-xs font-medium text-slate-200">Drop Image or Click</p>
          <p className="text-[10px] text-slate-400 mt-0.5">JPEG, PNG, WebP up to 25MB</p>
        </div>

        {/* Camera and URL Quick Actions */}
        <div className="grid grid-cols-2 gap-2 mt-2">
          <button
            onClick={onOpenWebcam}
            className="py-1.5 px-2 bg-studio-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg flex items-center justify-center gap-1.5 border border-white/5 transition-colors"
          >
            <Camera className="w-3.5 h-3.5 text-amber-400" />
            <span>Webcam</span>
          </button>
          <button
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="py-1.5 px-2 bg-studio-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg flex items-center justify-center gap-1.5 border border-white/5 transition-colors"
          >
            <Link className="w-3.5 h-3.5 text-purple-400" />
            <span>Image URL</span>
          </button>
        </div>

        {showUrlInput && (
          <div className="mt-2 flex gap-1">
            <input
              type="text"
              placeholder="https://example.com/image.jpg"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="flex-1 bg-studio-950 border border-white/10 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
            <button
              onClick={() => {
                if (urlInput.trim()) {
                  // create synthetic asset or upload
                  setShowUrlInput(false);
                }
              }}
              className="px-2 py-1 bg-cyan-500 text-slate-950 rounded-lg text-xs font-semibold"
            >
              Load
            </button>
          </div>
        )}
      </div>

      {/* Asset List Scroll Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Curated Presets */}
        <div>
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Curated Showcase Presets</span>
          </div>
          <div className="space-y-1.5">
            {samples.map((asset) => {
              const isActive = activeAsset?.id === asset.id;
              return (
                <div
                  key={asset.id}
                  onClick={() => onSelectAsset(asset)}
                  className={`p-2 rounded-xl flex items-center gap-3 cursor-pointer transition-all ${
                    isActive
                      ? 'bg-cyan-500/15 border border-cyan-500/40 text-white shadow-sm'
                      : 'hover:bg-studio-800 text-slate-300 border border-transparent'
                  }`}
                >
                  <img
                    src={asset.url}
                    alt={asset.original_name}
                    className="w-12 h-10 object-cover rounded-lg border border-white/10 bg-studio-950 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate capitalize">
                      {asset.original_name.replace('.jpg', '').replace('-', ' ')}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {asset.width}×{asset.height} • {asset.sample_category}
                    </p>
                  </div>
                  {isActive && <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>

        {/* User Uploads */}
        {userUploads.length > 0 && (
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ImageIcon className="w-3 h-3 text-cyan-400" />
              <span>User Uploads ({userUploads.length})</span>
            </div>
            <div className="space-y-1.5">
              {userUploads.map((asset) => {
                const isActive = activeAsset?.id === asset.id;
                return (
                  <div
                    key={asset.id}
                    onClick={() => onSelectAsset(asset)}
                    className={`p-2 rounded-xl flex items-center gap-3 cursor-pointer transition-all ${
                      isActive
                        ? 'bg-cyan-500/15 border border-cyan-500/40 text-white'
                        : 'hover:bg-studio-800 text-slate-300 border border-transparent'
                    }`}
                  >
                    <img
                      src={asset.url}
                      alt={asset.original_name}
                      className="w-12 h-10 object-cover rounded-lg border border-white/10 bg-studio-950 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">{asset.original_name}</p>
                      <p className="text-[10px] text-slate-400">
                        {asset.width}×{asset.height} • {(asset.file_size_bytes / 1024).toFixed(0)} KB
                      </p>
                    </div>
                    {isActive && <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Model & Device Selector */}
      <div className="p-3 border-t border-white/10 bg-studio-950/60">
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span className="flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span className="font-semibold text-slate-300">Active Architecture</span>
          </span>
          <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono">
            READY
          </span>
        </div>

        <select
          value={activeModel}
          onChange={(e) => onChangeModel(e.target.value)}
          className="w-full bg-studio-800 border border-white/10 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-cyan-500 cursor-pointer"
        >
          <option value="yolov12-nano">YOLOv12-Nano (Real-time Edge 38ms)</option>
          <option value="gemini-2.0-flash">Gemini 2.0 Flash Vision (Multimodal)</option>
          <option value="sam-2-vit-h">SAM 2 (Segment Anything ViT-H)</option>
          <option value="paddle-ocr">PaddleOCR + Document Transformer</option>
          <option value="florence-2-preview">Florence-2 (Unified Spatial)</option>
        </select>
      </div>
    </aside>
  );
};
