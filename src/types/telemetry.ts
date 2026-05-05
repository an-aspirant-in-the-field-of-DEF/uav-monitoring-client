export type SysState = 0 | 1 | 2;
export type DeviceStatus = 'ONLINE' | 'OFFLINE';
export type FlightState =
  | 'GROUND'
  | 'TAKEOFF'
  | 'CLIMB'
  | 'CRUISE'
  | 'TURN'
  | 'DESCENT'
  | 'LAND'
  | 'EMERGENCY';

export interface TelemetryMessage {
  type: 'TELEMETRY';
  device_id: string;
  session_id: number;
  received_at: string;
  roll: number;
  pitch: number;
  yaw: number;
  alt: number;
  speed: number;
  lat: number;
  lon: number;
  heading: number;
  flight_state: FlightState;
  sys_state: SysState;
  fault_code: number;
  se_ms: number;
  ce_ms: number;
}

export interface DeviceStatusMessage {
  type: 'DEVICE_STATUS';
  device_id: string;
  status: DeviceStatus;
  at: string;
}

export interface Device {
  device_id: string;
  name: string;
  status: DeviceStatus;
  last_seen_at: string | null;
}

export interface FlightSession {
  id: number;
  device_id: string;
  start_time: string;
  end_time: string | null;
}

export interface FaultEvent {
  id: number;
  device_id: string;
  session_id: number;
  occurred_at: string;
  prev_sys_state: SysState;
  curr_sys_state: SysState;
  roll: number;
  pitch: number;
  recovery_ms: number | null;
}

// REST API /api/sessions/{id}/telemetry 응답 타입 (type 필드 없음)
export interface TelemetryHistoryItem {
  id: number;
  device_id: string;
  session_id: number;
  received_at: string;
  roll: number;
  pitch: number;
  yaw: number;
  alt: number;
  speed: number;
  lat: number;
  lon: number;
  heading: number;
  flight_state: FlightState;
  sys_state: SysState;
  fault_code: number;
  se_ms: number;
  ce_ms: number;
}
