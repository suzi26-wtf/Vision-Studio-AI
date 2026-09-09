import {
  AnalyticsDashboardResponse,
  CaptionResponse,
  ColorPaletteResponse,
  DetectionResponse,
  EXIFResponse,
  MediaAsset,
  OCRResponse,
  PipelineTraceResponse,
  ProcessedImageResponse,
  PromptedDetectionResponse,
  QRCodeResponse,
  SegmentationResponse,
  VQAResponse,
} from '../types/vision';

const API_BASE = '/api/v1';

export async function fetchMediaLibrary(): Promise<{ items: MediaAsset[]; samples: MediaAsset[] }> {
  const res = await fetch(`${API_BASE}/media`);
  if (!res.ok) throw new Error('Failed to fetch media library');
  const data = await res.json();
  return {
    items: data.items || [],
    samples: data.samples || [],
  };
}

export async function uploadImageFile(file: File): Promise<MediaAsset> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`${API_BASE}/media/upload`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to upload image');
  return res.json();
}

export async function runObjectDetection(
  mediaId: string,
  conf: number = 0.45,
  iou: number = 0.50,
  maxDet: number = 50
): Promise<DetectionResponse> {
  const res = await fetch(
    `${API_BASE}/vision/detect/${mediaId}?confidence_threshold=${conf}&iou_threshold=${iou}&max_detections=${maxDet}`,
    { method: 'POST' }
  );
  if (!res.ok) throw new Error('Object detection failed');
  return res.json();
}

export async function runSegmentation(mediaId: string): Promise<SegmentationResponse> {
  const res = await fetch(`${API_BASE}/vision/segment/${mediaId}`, { method: 'POST' });
  if (!res.ok) throw new Error('Segmentation failed');
  return res.json();
}

export async function runOCR(mediaId: string): Promise<OCRResponse> {
  const res = await fetch(`${API_BASE}/vision/ocr/${mediaId}`, { method: 'POST' });
  if (!res.ok) throw new Error('OCR extraction failed');
  return res.json();
}

export async function runCaption(mediaId: string): Promise<CaptionResponse> {
  const res = await fetch(`${API_BASE}/vision/caption/${mediaId}`, { method: 'POST' });
  if (!res.ok) throw new Error('Captioning failed');
  return res.json();
}

export async function runVQA(mediaId: string, question: string): Promise<VQAResponse> {
  const res = await fetch(`${API_BASE}/vision/vqa/${mediaId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  if (!res.ok) throw new Error('Visual Q&A failed');
  return res.json();
}

export async function runPromptedDetection(
  mediaId: string,
  prompt: string,
  threshold: number = 0.40
): Promise<PromptedDetectionResponse> {
  const res = await fetch(`${API_BASE}/vision/prompted-detect/${mediaId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, confidence_threshold: threshold }),
  });
  if (!res.ok) throw new Error('Prompted detection failed');
  return res.json();
}

export async function runRemoveBackground(mediaId: string): Promise<ProcessedImageResponse> {
  const res = await fetch(`${API_BASE}/vision/remove-bg/${mediaId}`, { method: 'POST' });
  if (!res.ok) throw new Error('Background removal failed');
  return res.json();
}

export async function runFaceBlur(mediaId: string): Promise<ProcessedImageResponse> {
  const res = await fetch(`${API_BASE}/vision/face-blur/${mediaId}`, { method: 'POST' });
  if (!res.ok) throw new Error('Face blur failed');
  return res.json();
}

export async function runDocumentScan(mediaId: string): Promise<ProcessedImageResponse> {
  const res = await fetch(`${API_BASE}/vision/scan-doc/${mediaId}`, { method: 'POST' });
  if (!res.ok) throw new Error('Document scan failed');
  return res.json();
}

export async function fetchColorPalette(mediaId: string): Promise<ColorPaletteResponse> {
  const res = await fetch(`${API_BASE}/vision/palette/${mediaId}`);
  if (!res.ok) throw new Error('Color palette extraction failed');
  return res.json();
}

export async function fetchEXIF(mediaId: string): Promise<EXIFResponse> {
  const res = await fetch(`${API_BASE}/vision/exif/${mediaId}`);
  if (!res.ok) throw new Error('EXIF extraction failed');
  return res.json();
}

export async function fetchQRCodes(mediaId: string): Promise<QRCodeResponse> {
  const res = await fetch(`${API_BASE}/vision/qr-decode/${mediaId}`);
  if (!res.ok) throw new Error('QR/Barcode detection failed');
  return res.json();
}

export async function fetchPipelineTrace(mediaId: string, task: string = 'Vision Studio Pipeline'): Promise<PipelineTraceResponse> {
  const res = await fetch(`${API_BASE}/vision/pipeline-trace/${mediaId}?task=${encodeURIComponent(task)}`);
  if (!res.ok) throw new Error('Pipeline trace failed');
  return res.json();
}

export async function detectWebcamFrame(blob: Blob): Promise<{ boxes: any[]; fps: number; latency_ms: number }> {
  const formData = new FormData();
  formData.append('file', blob, 'frame.jpg');
  const res = await fetch(`${API_BASE}/vision/detect-frame`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Live frame detection failed');
  return res.json();
}

export function getAnnotatedImageUrl(mediaId: string): string {
  return `${API_BASE}/vision/export/annotated/${mediaId}`;
}

export function getPdfReportUrl(mediaId: string): string {
  return `${API_BASE}/vision/export/pdf-report/${mediaId}`;
}

export async function processBatchImages(files: File[]): Promise<Blob> {
  const formData = new FormData();
  for (const file of files) {
    formData.append('files', file);
  }
  const res = await fetch(`${API_BASE}/vision/batch`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Batch processing failed');
  return res.blob();
}

export async function fetchAnalyticsDashboard(): Promise<AnalyticsDashboardResponse> {
  const res = await fetch(`${API_BASE}/analytics/dashboard`);
  if (!res.ok) throw new Error('Failed to fetch analytics dashboard');
  return res.json();
}
