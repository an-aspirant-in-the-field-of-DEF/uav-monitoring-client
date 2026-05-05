import axiosInstance from './axios';
import type { FlightSession, TelemetryMessage, TelemetryHistoryItem, FaultEvent } from '../types/telemetry';

export async function getSessions(): Promise<FlightSession[]> {
  const res = await axiosInstance.get<FlightSession[]>('/api/sessions');
  return res.data;
}

export async function getSessionTelemetry(sessionId: number): Promise<TelemetryMessage[]> {
  const res = await axiosInstance.get<TelemetryHistoryItem[]>(`/api/sessions/${sessionId}/telemetry`);
  return res.data.map((item) => ({ ...item, type: 'TELEMETRY' as const }));
}

export async function getSessionFaults(sessionId: number): Promise<FaultEvent[]> {
  const res = await axiosInstance.get<FaultEvent[]>(`/api/sessions/${sessionId}/faults`);
  return res.data;
}
