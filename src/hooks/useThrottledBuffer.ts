import { useState, useEffect } from 'react';
import { useTelemetryStore } from '../store/telemetryStore';
import type { TelemetryMessage } from '../types/telemetry';

/**
 * 스토어 구독 없이 타이머 기반으로 버퍼 스냅샷을 가져옴.
 * intervalMs 마다만 컴포넌트가 리렌더됨 (50ms 연속 리렌더 없음).
 */
export function useThrottledBuffer(intervalMs = 500): TelemetryMessage[] {
  const [buffer, setBuffer] = useState<TelemetryMessage[]>(
    () => useTelemetryStore.getState().telemetryBuffer,
  );

  useEffect(() => {
    // 즉시 1회 갱신 후 인터벌 시작
    setBuffer(useTelemetryStore.getState().telemetryBuffer);
    const id = setInterval(() => {
      setBuffer(useTelemetryStore.getState().telemetryBuffer);
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);

  return buffer;
}
