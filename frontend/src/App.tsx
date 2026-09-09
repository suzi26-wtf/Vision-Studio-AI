import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  MediaAsset,
  BoundingBox,
  DetectionResponse,
  SegmentationResponse,
  OCRResponse,
  CaptionResponse,
  VQAResponse,
  PromptedDetectionResponse,
  ProcessedImageResponse,
  ColorPaletteResponse,
  EXIFResponse,
  QRCodeResponse,
  PipelineTraceResponse,
  AnalyticsDashboardResponse,
  LayerVisibility,
} from './types/vision';
import {
  fetchMediaLibrary,
  uploadImageFile,
  runObjectDetection,
  runSegmentation,
  runOCR,
  runCaption,
  runVQA,
  runPromptedDetection,
  runRemoveBackground,
  runFaceBlur,
  runDocumentScan,
  fetchColorPalette,
  fetchEXIF,
  fetchQRCodes,
  fetchPipelineTrace,
  fetchAnalyticsDashboard,
  getAnnotatedImageUrl,
  getPdfReportUrl,
} from './services/api';
import { Header, StudioView } from './components/common/Header';
import { WebcamModal } from './components/common/WebcamModal';
import { CropInspectModal } from './components/common/CropInspectModal';
import { AssetSidebar } from './components/sidebar/AssetSidebar';
import { VisionCanvas } from './components/canvas/VisionCanvas';
import { ToolsPanel } from './components/tools/ToolsPanel';
import { ProcessingTimeline } from './components/timeline/ProcessingTimeline';
import { ModelComparisonView } from './components/views/ModelComparisonView';
import { MultiModelComparisonGrid } from './components/views/MultiModelComparisonGrid';
import { BatchProcessingView } from './components/views/BatchProcessingView';
import { AnalyticsDashboard } from './components/views/AnalyticsDashboard';
import { UploadCloud } from 'lucide-react';

export function App() {
  // Navigation
  const [currentView, setCurrentView] = useState<StudioView>('canvas');

  // Media Assets
  const [samples, setSamples] = useState<MediaAsset[]>([]);
  const [userUploads, setUserUploads] = useState<MediaAsset[]>([]);
  const [activeAsset, setActiveAsset] = useState<MediaAsset | null>(null);

  // Active Model & Sliders
  const [activeModel, setActiveModel] = useState<string>('yolov12-nano');
  const [confidenceThreshold, setConfidenceThreshold] = useState<number>(0.45);
  const [iouThreshold, setIouThreshold] = useState<number>(0.50);
  const [maxDetections, setMaxDetections] = useState<number>(50);

  // Vision Results
  const [detections, setDetections] = useState<DetectionResponse | null>(null);
  const [segmentation, setSegmentation] = useState<SegmentationResponse | null>(null);
  const [ocrData, setOcrData] = useState<OCRResponse | null>(null);
  const [captionData, setCaptionData] = useState<CaptionResponse | null>(null);
  const [vqaData, setVqaData] = useState<VQAResponse | null>(null);
  const [promptedData, setPromptedData] = useState<PromptedDetectionResponse | null>(null);
  const [processedImage, setProcessedImage] = useState<ProcessedImageResponse | null>(null);
  const [paletteData, setPaletteData] = useState<ColorPaletteResponse | null>(null);
  const [exifData, setExifData] = useState<EXIFResponse | null>(null);
  const [qrData, setQrData] = useState<QRCodeResponse | null>(null);
  const [pipelineTrace, setPipelineTrace] = useState<PipelineTraceResponse | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsDashboardResponse | null>(null);

  // Layer Visibility
  const [activeLayers, setActiveLayers] = useState<LayerVisibility>({
    boundingBoxes: true,
    segmentationMasks: false,
    ocrSpans: false,
    confidenceHeatmap: false,
    vqaRegion: false,
    splitComparison: false,
  });

  // UI States
  const [loadingTool, setLoadingTool] = useState<string | null>(null);
  const [isWebcamOpen, setIsWebcamOpen] = useState<boolean>(false);
  const [isTimelineOpen, setIsTimelineOpen] = useState<boolean>(true);
  const [hoveredDetectionId, setHoveredDetectionId] = useState<string | null>(null);
  const [inspectedBox, setInspectedBox] = useState<BoundingBox | null>(null);
  const [isWindowDragging, setIsWindowDragging] = useState<boolean>(false);
  const dragCounter = useRef(0);

  // Initial Load
  useEffect(() => {
    fetchMediaLibrary()
      .then((res) => {
        setSamples(res.samples);
        setUserUploads(res.items);
        if (res.samples.length > 0) {
          handleSelectAsset(res.samples[0]);
        }
      })
      .catch((err: unknown) => console.error('Media library error:', err));

    fetchAnalyticsDashboard()
      .then(setAnalyticsData)
      .catch((err: unknown) => console.error('Analytics error:', err));
  }, []);

  // Global Clipboard Paste (Ctrl+V) listener
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            handleUploadFile(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  // Window-level Drag and Drop overlay
  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current += 1;
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsWindowDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current -= 1;
    if (dragCounter.current === 0) {
      setIsWindowDragging(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWindowDragging(false);
    dragCounter.current = 0;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        handleUploadFile(file);
      }
    }
  };

  // When an asset is selected, reset transient layers and run YOLO & Trace
  const handleSelectAsset = useCallback(
    async (asset: MediaAsset) => {
      setActiveAsset(asset);
      setSegmentation(null);
      setOcrData(null);
      setCaptionData(null);
      setVqaData(null);
      setPromptedData(null);
      setProcessedImage(null);
      setPaletteData(null);
      setExifData(null);
      setQrData(null);
      setInspectedBox(null);

      // Run Object Detection & Trace
      setLoadingTool('YOLO Detection');
      try {
        const [detRes, traceRes] = await Promise.all([
          runObjectDetection(asset.id, confidenceThreshold, iouThreshold, maxDetections),
          fetchPipelineTrace(asset.id, 'Asset Ingestion & YOLOv12 Detection'),
        ]);
        setDetections(detRes);
        setPipelineTrace(traceRes);
        setActiveLayers((prev) => ({ ...prev, boundingBoxes: true, splitComparison: false }));
      } catch (err) {
        console.error('Inference error:', err);
      } finally {
        setLoadingTool(null);
      }
    },
    [confidenceThreshold, iouThreshold, maxDetections]
  );

  // File Upload Handler
  const handleUploadFile = async (file: File) => {
    setLoadingTool('Uploading Media');
    try {
      const asset = await uploadImageFile(file);
      setUserUploads((prev) => [asset, ...prev]);
      handleSelectAsset(asset);
    } catch (err) {
      console.error('Upload error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Run YOLO Detection
  const handleRunDetection = async () => {
    if (!activeAsset) return;
    setLoadingTool('YOLO Detection');
    try {
      const res = await runObjectDetection(
        activeAsset.id,
        confidenceThreshold,
        iouThreshold,
        maxDetections
      );
      setDetections(res);
      setActiveLayers((prev) => ({ ...prev, boundingBoxes: true }));
      const trace = await fetchPipelineTrace(activeAsset.id, 'YOLOv12 Object Detection');
      setPipelineTrace(trace);
    } catch (err) {
      console.error('Detection error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Run SAM 2 Segmentation
  const handleRunSegmentation = async () => {
    if (!activeAsset) return;
    setLoadingTool('SAM 2 Segmentation');
    try {
      const res = await runSegmentation(activeAsset.id);
      setSegmentation(res);
      setActiveLayers((prev) => ({ ...prev, segmentationMasks: true }));
      const trace = await fetchPipelineTrace(activeAsset.id, 'SAM 2 ViT-H Polygon Segmentation');
      setPipelineTrace(trace);
    } catch (err) {
      console.error('Segmentation error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Run OCR & Tables
  const handleRunOCR = async () => {
    if (!activeAsset) return;
    setLoadingTool('PaddleOCR & Tables');
    try {
      const res = await runOCR(activeAsset.id);
      setOcrData(res);
      setActiveLayers((prev) => ({ ...prev, ocrSpans: true }));
      const trace = await fetchPipelineTrace(activeAsset.id, 'PaddleOCR & Structured Table Extraction');
      setPipelineTrace(trace);
    } catch (err) {
      console.error('OCR error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Run Captioning
  const handleRunCaption = async () => {
    if (!activeAsset) return;
    setLoadingTool('Gemini Vision Caption');
    try {
      const res = await runCaption(activeAsset.id);
      setCaptionData(res);
      const trace = await fetchPipelineTrace(activeAsset.id, 'Gemini 2.0 Flash Multimodal Captioning');
      setPipelineTrace(trace);
    } catch (err) {
      console.error('Caption error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Run Visual Q&A
  const handleRunVQA = async (question: string) => {
    if (!activeAsset) return;
    setLoadingTool('Visual Q&A Grounding');
    try {
      const res = await runVQA(activeAsset.id, question);
      setVqaData(res);
      if (res.highlighted_region) {
        setActiveLayers((prev) => ({ ...prev, vqaRegion: true }));
      }
      const trace = await fetchPipelineTrace(activeAsset.id, 'Gemini Vision VQA Grounding');
      setPipelineTrace(trace);
    } catch (err) {
      console.error('VQA error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Run Prompted Detection
  const handleRunPromptedDetection = async (prompt: string) => {
    if (!activeAsset) return;
    setLoadingTool(`Detecting: ${prompt}`);
    try {
      const res = await runPromptedDetection(activeAsset.id, prompt, confidenceThreshold);
      setPromptedData(res);
      setDetections({
        media_id: activeAsset.id,
        model: 'Gemini Zero-Shot Grounding',
        total_objects: res.total_matches,
        detections: res.matches,
        class_counts: { [prompt]: res.total_matches },
        execution_time_ms: res.execution_time_ms,
        explainability: {
          nms_iou_threshold: iouThreshold,
          confidence_threshold: confidenceThreshold,
          raw_proposals_evaluated: res.total_matches,
          suppressed_overlapping: 0,
          dominant_classes: [prompt],
        },
      });
      setActiveLayers((prev) => ({ ...prev, boundingBoxes: true }));
      const trace = await fetchPipelineTrace(activeAsset.id, `Prompted Zero-Shot: ${prompt}`);
      setPipelineTrace(trace);
    } catch (err) {
      console.error('Prompted detection error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Remove Background
  const handleRunRemoveBackground = async () => {
    if (!activeAsset) return;
    setLoadingTool('Removing Background');
    try {
      const res = await runRemoveBackground(activeAsset.id);
      setProcessedImage(res);
      setActiveLayers((prev) => ({ ...prev, splitComparison: true }));
      const trace = await fetchPipelineTrace(activeAsset.id, 'Alpha Saliency Background Cutout');
      setPipelineTrace(trace);
    } catch (err) {
      console.error('Remove BG error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Face Blur
  const handleRunFaceBlur = async () => {
    if (!activeAsset) return;
    setLoadingTool('Privacy Face Blur');
    try {
      const res = await runFaceBlur(activeAsset.id);
      setProcessedImage(res);
      setActiveLayers((prev) => ({ ...prev, splitComparison: true }));
      const trace = await fetchPipelineTrace(activeAsset.id, 'Facial Privacy Anonymization');
      setPipelineTrace(trace);
    } catch (err) {
      console.error('Face blur error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Document Scan
  const handleRunDocumentScan = async () => {
    if (!activeAsset) return;
    setLoadingTool('Document Perspective Scan');
    try {
      const res = await runDocumentScan(activeAsset.id);
      setProcessedImage(res);
      setActiveLayers((prev) => ({ ...prev, splitComparison: true }));
      const trace = await fetchPipelineTrace(activeAsset.id, 'Homography Document Binarization');
      setPipelineTrace(trace);
    } catch (err) {
      console.error('Document scan error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Color Palette
  const handleFetchPalette = async () => {
    if (!activeAsset) return;
    setLoadingTool('Extracting Color Palette');
    try {
      const res = await fetchColorPalette(activeAsset.id);
      setPaletteData(res);
    } catch (err) {
      console.error('Palette error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // EXIF
  const handleFetchEXIF = async () => {
    if (!activeAsset) return;
    setLoadingTool('Reading EXIF Metadata');
    try {
      const res = await fetchEXIF(activeAsset.id);
      setExifData(res);
    } catch (err) {
      console.error('EXIF error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // QR / Barcode
  const handleFetchQR = async () => {
    if (!activeAsset) return;
    setLoadingTool('Decoding QR & Barcodes');
    try {
      const res = await fetchQRCodes(activeAsset.id);
      setQrData(res);
    } catch (err) {
      console.error('QR error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Run Full Pipeline
  const handleRunFullPipeline = async () => {
    if (!activeAsset) return;
    setLoadingTool('Full Vision Pipeline');
    try {
      const [det, seg, ocr, cap, trace] = await Promise.all([
        runObjectDetection(activeAsset.id, confidenceThreshold, iouThreshold, maxDetections),
        runSegmentation(activeAsset.id),
        runOCR(activeAsset.id),
        runCaption(activeAsset.id),
        fetchPipelineTrace(activeAsset.id, 'Full Vision AI Studio Pipeline'),
      ]);
      setDetections(det);
      setSegmentation(seg);
      setOcrData(ocr);
      setCaptionData(cap);
      setPipelineTrace(trace);
      setActiveLayers({
        boundingBoxes: true,
        segmentationMasks: true,
        ocrSpans: true,
        confidenceHeatmap: false,
        vqaRegion: false,
        splitComparison: false,
      });
    } catch (err) {
      console.error('Full pipeline error:', err);
    } finally {
      setLoadingTool(null);
    }
  };

  // Export 1: Burned-in Annotated PNG
  const handleExportAnnotatedImage = () => {
    if (!activeAsset) return;
    const url = getAnnotatedImageUrl(activeAsset.id);
    const a = document.createElement('a');
    a.href = url;
    a.download = `annotated_${activeAsset.original_name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Export 2: Executive PDF Report
  const handleExportPdfReport = () => {
    if (!activeAsset) return;
    const url = getPdfReportUrl(activeAsset.id);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vision_report_${activeAsset.original_name}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Export 3: Standard COCO JSON
  const handleExportCocoJson = () => {
    if (!activeAsset) return;
    const coco = {
      info: {
        description: 'Vision Studio AI Annotations',
        year: 2026,
        date_created: new Date().toISOString(),
      },
      images: [
        {
          id: 1,
          width: activeAsset.width,
          height: activeAsset.height,
          file_name: activeAsset.original_name,
        },
      ],
      annotations: (detections?.detections || []).map((b, idx) => ({
        id: idx + 1,
        image_id: 1,
        category_id: b.class_id,
        bbox: [
          Math.round(b.x * activeAsset.width),
          Math.round(b.y * activeAsset.height),
          Math.round(b.width * activeAsset.width),
          Math.round(b.height * activeAsset.height),
        ],
        area: Math.round(b.width * activeAsset.width * b.height * activeAsset.height),
        score: b.confidence,
        label: b.label,
      })),
      categories: Object.keys(detections?.class_counts || {}).map((name, idx) => ({
        id: idx + 1,
        name,
        supercategory: 'object',
      })),
    };

    const blob = new Blob([JSON.stringify(coco, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coco_annotations_${activeAsset.original_name}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Export 4: Detections CSV
  const handleExportCsv = () => {
    if (!activeAsset || !detections) return;
    const headers = ['ID', 'Label', 'Confidence', 'Class_ID', 'X', 'Y', 'Width', 'Height'];
    const rows = detections.detections.map((b) => [
      b.id,
      `"${b.label}"`,
      b.confidence.toFixed(4),
      b.class_id,
      b.x.toFixed(4),
      b.y.toFixed(4),
      b.width.toFixed(4),
      b.height.toFixed(4),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `detections_${activeAsset.original_name}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleToggleLayer = (layer: keyof LayerVisibility) => {
    setActiveLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  return (
    <div
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className="flex flex-col h-screen w-screen overflow-hidden bg-studio-950 text-slate-100 font-sans relative"
    >
      {/* Global Drag & Drop Overlay */}
      {isWindowDragging && (
        <div className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-8 border-4 border-dashed border-cyan-400 pointer-events-none animate-in fade-in duration-150">
          <div className="p-6 rounded-full bg-cyan-500/20 text-cyan-400 mb-4 border border-cyan-500/40 animate-bounce">
            <UploadCloud className="w-16 h-16" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Drop Image to Ingest</h2>
          <p className="text-sm text-cyan-300 font-mono">
            Directly uploads to Vision Studio AI and runs YOLOv12 inference automatically
          </p>
        </div>
      )}

      {/* Top Header */}
      <Header
        currentView={currentView}
        onChangeView={setCurrentView}
        onRunFullPipeline={handleRunFullPipeline}
        onOpenWebcam={() => setIsWebcamOpen(true)}
        onExportAnnotatedImage={handleExportAnnotatedImage}
        onExportPdfReport={handleExportPdfReport}
        onExportCocoJson={handleExportCocoJson}
        onExportCsv={handleExportCsv}
        isRunning={!!loadingTool}
        activeImageName={activeAsset?.original_name}
        hasActiveImage={!!activeAsset}
      />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* View 1: Main Vision Canvas Mode */}
        {currentView === 'canvas' && (
          <>
            {/* Left Asset Explorer Sidebar */}
            <AssetSidebar
              samples={samples}
              userUploads={userUploads}
              activeAsset={activeAsset}
              onSelectAsset={handleSelectAsset}
              onUploadFile={handleUploadFile}
              onOpenWebcam={() => setIsWebcamOpen(true)}
              activeModel={activeModel}
              onChangeModel={setActiveModel}
            />

            {/* Center Interactive Vision Canvas */}
            <main className="flex-1 h-full relative overflow-hidden flex flex-col justify-between">
              <div className="flex-1 relative overflow-hidden">
                {activeAsset ? (
                  <VisionCanvas
                    imageUrl={activeAsset.url}
                    imageWidth={activeAsset.width}
                    imageHeight={activeAsset.height}
                    detections={detections?.detections || []}
                    segmentationMasks={segmentation?.masks || []}
                    ocrLines={ocrData?.lines || []}
                    heatmapUrl={detections?.confidence_heatmap_url}
                    vqaRegion={vqaData?.highlighted_region}
                    processedImage={processedImage}
                    activeLayers={activeLayers}
                    onToggleLayer={handleToggleLayer}
                    hoveredDetectionId={hoveredDetectionId}
                    onHoverDetection={setHoveredDetectionId}
                    onSelectDetection={(box) => setInspectedBox(box)}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                    Select an asset from the sidebar or drop an image to inspect
                  </div>
                )}
              </div>

              {/* Collapsible Bottom Timeline & Trace */}
              <ProcessingTimeline
                trace={pipelineTrace}
                isOpen={isTimelineOpen}
                onToggleOpen={() => setIsTimelineOpen(!isTimelineOpen)}
              />
            </main>

            {/* Right Tools & Inspector Panel */}
            <ToolsPanel
              activeMediaId={activeAsset?.id || null}
              detections={detections}
              segmentation={segmentation}
              ocrData={ocrData}
              captionData={captionData}
              vqaData={vqaData}
              promptedData={promptedData}
              processedImage={processedImage}
              paletteData={paletteData}
              exifData={exifData}
              qrData={qrData}
              loadingTool={loadingTool}
              onRunDetection={handleRunDetection}
              onRunSegmentation={handleRunSegmentation}
              onRunOCR={handleRunOCR}
              onRunCaption={handleRunCaption}
              onRunVQA={handleRunVQA}
              onRunPromptedDetection={handleRunPromptedDetection}
              onRunRemoveBackground={handleRunRemoveBackground}
              onRunFaceBlur={handleRunFaceBlur}
              onRunDocumentScan={handleRunDocumentScan}
              onFetchPalette={handleFetchPalette}
              onFetchEXIF={handleFetchEXIF}
              onFetchQR={handleFetchQR}
              confidenceThreshold={confidenceThreshold}
              onChangeConfidence={setConfidenceThreshold}
              iouThreshold={iouThreshold}
              onChangeIoU={setIouThreshold}
              maxDetections={maxDetections}
              onChangeMaxDetections={setMaxDetections}
              hoveredDetectionId={hoveredDetectionId}
              onHoverDetection={setHoveredDetectionId}
            />
          </>
        )}

        {/* View 2: 4-Way Synchronized Model Comparison */}
        {currentView === 'compare' && (
          <MultiModelComparisonGrid
            asset={activeAsset}
            cachedDetection={detections}
            cachedSegmentation={segmentation}
            cachedOCR={ocrData}
            cachedCaption={captionData}
          />
        )}

        {/* View 3: Batch Processing Engine */}
        {currentView === 'batch' && <BatchProcessingView />}

        {/* View 4: Model Benchmark Comparison */}
        {currentView === 'benchmarks' && (
          <ModelComparisonView benchmarks={analyticsData?.model_benchmarks || []} />
        )}

        {/* View 5: Analytics Operations Hub */}
        {currentView === 'analytics' && <AnalyticsDashboard data={analyticsData} />}
      </div>

      {/* Webcam Live 30 FPS Ingestion Modal */}
      <WebcamModal
        isOpen={isWebcamOpen}
        onClose={() => setIsWebcamOpen(false)}
        onCapture={handleUploadFile}
      />

      {/* Interactive Crop Inspector Modal */}
      {activeAsset && (
        <CropInspectModal
          isOpen={!!inspectedBox}
          onClose={() => setInspectedBox(null)}
          box={inspectedBox}
          imageUrl={activeAsset.url}
          imageWidth={activeAsset.width}
          imageHeight={activeAsset.height}
        />
      )}
    </div>
  );
}

export default App;
