import { useShallow } from 'zustand/react/shallow';
import { useTelemetryStore } from '../store/telemetryStore';
import type { TelemetryMessage, DeviceStatus } from '../types/telemetry';

interface UseTelemetryResult {
  latest: TelemetryMessage | null;
  telemetryBuffer: TelemetryMessage[];
  deviceStatus: DeviceStatus;
  wsConnected: boolean;
}

export function useTelemetry(): UseTelemetryResult {
  return useTelemetryStore(
    useShallow((s) => ({
      latest: s.latest,
      telemetryBuffer: s.telemetryBuffer,
      deviceStatus: s.deviceStatus,
      wsConnected: s.wsConnected,
    }))
  );
}
