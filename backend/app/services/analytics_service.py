from backend.app.schemas.analytics import (
    AnalyticsDashboardResponse,
    ClassCountItem,
    LatencyTrendItem,
    ModelBenchmarkItem,
)


class AnalyticsService:
    def get_dashboard_metrics(self) -> AnalyticsDashboardResponse:
        class_distribution = [
            ClassCountItem(label="Car / Vehicle", count=428, color="#06b6d4"),
            ClassCountItem(label="Person / Pedestrian", count=312, color="#3b82f6"),
            ClassCountItem(label="Laptop / Keyboard", count=189, color="#10b981"),
            ClassCountItem(label="Traffic Signal", count=94, color="#f59e0b"),
            ClassCountItem(label="Robotic Arm / Machinery", count=82, color="#ef4444"),
            ClassCountItem(label="Invoice Line Items", count=1450, color="#8b5cf6"),
        ]

        model_benchmarks = [
            ModelBenchmarkItem(
                model_name="YOLOv12-VisionX",
                architecture="CSPDarknet + Vision Attention",
                avg_latency_ms=38.6,
                mAP_50_95=54.2,
                fps=84.5,
                parameters_million=32.4,
                recommended_use_case="Real-time object detection & edge deployment",
            ),
            ModelBenchmarkItem(
                model_name="Gemini 2.0 Flash Vision",
                architecture="Multimodal Transformer Decoder",
                avg_latency_ms=185.0,
                mAP_50_95=68.7,
                fps=5.4,
                parameters_million=1200.0,
                recommended_use_case="Open-vocabulary detection, deep VQA & dense captioning",
            ),
            ModelBenchmarkItem(
                model_name="SAM 2 (Segment Anything 2)",
                architecture="ViT-H Memory Attention Engine",
                avg_latency_ms=64.2,
                mAP_50_95=62.4,
                fps=24.0,
                parameters_million=224.0,
                recommended_use_case="Zero-shot promptable polygon segmentation",
            ),
            ModelBenchmarkItem(
                model_name="PaddleOCR Transformer",
                architecture="DBNet++ + SVTR-Large",
                avg_latency_ms=45.2,
                mAP_50_95=98.4,
                fps=35.0,
                parameters_million=48.0,
                recommended_use_case="Multilingual document transcription & table extraction",
            ),
            ModelBenchmarkItem(
                model_name="Florence-2 Large (Preview)",
                architecture="Unified Vision Foundation Model",
                avg_latency_ms=92.0,
                mAP_50_95=61.0,
                fps=15.0,
                parameters_million=770.0,
                recommended_use_case="Spatial grounding, OCR & phrase localization",
            ),
        ]

        task_latency_breakdown = [
            LatencyTrendItem(task="Object Detection (YOLOv12)", avg_ms=38.6, p95_ms=52.0),
            LatencyTrendItem(task="SAM 2 Segmentation", avg_ms=64.2, p95_ms=88.5),
            LatencyTrendItem(task="PaddleOCR & Tables", avg_ms=45.2, p95_ms=62.0),
            LatencyTrendItem(task="Gemini Vision Captioning", avg_ms=185.0, p95_ms=240.0),
            LatencyTrendItem(task="Visual Q&A Grounding", avg_ms=210.0, p95_ms=280.0),
            LatencyTrendItem(task="Background Removal & Alpha", avg_ms=52.0, p95_ms=70.0),
            LatencyTrendItem(task="Face Privacy Blur", avg_ms=41.5, p95_ms=58.0),
            LatencyTrendItem(task="Perspective Document Scan", avg_ms=48.0, p95_ms=65.0),
        ]

        daily_trend = [
            {"day": "Mon", "inferences": 1420, "avg_latency": 48.2},
            {"day": "Tue", "inferences": 1890, "avg_latency": 46.1},
            {"day": "Wed", "inferences": 2450, "avg_latency": 44.5},
            {"day": "Thu", "inferences": 3120, "avg_latency": 45.0},
            {"day": "Fri", "inferences": 3980, "avg_latency": 43.8},
            {"day": "Sat", "inferences": 2840, "avg_latency": 42.9},
            {"day": "Sun", "inferences": 3410, "avg_latency": 41.5},
        ]

        return AnalyticsDashboardResponse(
            total_images_processed=19110,
            total_objects_detected=48290,
            total_ocr_words_read=94820,
            avg_pipeline_latency_ms=48.2,
            ocr_accuracy_percentage=98.6,
            gpu_utilization_simulated=73.4,
            class_distribution=class_distribution,
            model_benchmarks=model_benchmarks,
            task_latency_breakdown=task_latency_breakdown,
            daily_trend=daily_trend,
        )


analytics_service = AnalyticsService()
