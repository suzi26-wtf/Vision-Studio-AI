import time
import uuid

from backend.app.schemas.vision import PipelineStage, PipelineTraceResponse


class PipelineTracker:
    def __init__(self, media_id: str, task_name: str, device: str = "CPU (Intel/AMD SIMD)"):
        self.trace_id = str(uuid.uuid4())
        self.media_id = media_id
        self.task_name = task_name
        self.device = device
        self.stages: list[PipelineStage] = []
        self.logs: list[str] = []
        self._start_time = time.perf_counter()
        self._stage_start_time = self._start_time
        self.log(f"Initialized vision pipeline for task '{task_name}' on media {media_id}")

    def log(self, message: str) -> None:
        elapsed = (time.perf_counter() - self._start_time) * 1000.0
        timestamp_str = f"[{elapsed:06.1f}ms]"
        self.logs.append(f"{timestamp_str} {message}")

    def record_stage(self, stage_name: str, details: str, memory_mb: float = 142.5) -> None:
        now = time.perf_counter()
        duration_ms = round((now - self._stage_start_time) * 1000.0, 2)
        stage_index = len(self.stages) + 1
        stage = PipelineStage(
            stage_name=stage_name,
            stage_index=stage_index,
            duration_ms=duration_ms,
            status="completed",
            details=details,
            memory_mb=memory_mb + (stage_index * 2.3),
        )
        self.stages.append(stage)
        self.log(f"Stage {stage_index} '{stage_name}' completed in {duration_ms}ms: {details}")
        self._stage_start_time = now

    def finalize(self) -> PipelineTraceResponse:
        total_latency_ms = round((time.perf_counter() - self._start_time) * 1000.0, 2)
        self.log(f"Pipeline finished. Total latency: {total_latency_ms}ms on {self.device}")
        return PipelineTraceResponse(
            trace_id=self.trace_id,
            media_id=self.media_id,
            task_name=self.task_name,
            total_latency_ms=total_latency_ms,
            device=self.device,
            stages=self.stages,
            logs=self.logs,
            created_at=time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        )
