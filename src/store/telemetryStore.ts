import { create } from 'zustand';
import type { TelemetryMessage, DeviceStatus, FlightSession } from '../types/telemetry';

interface FaultLogEntry {
  time: string;
  message: string;
  level: 'NORMAL' | 'DEGRADED' | 'SAFE';
}

interface TelemetryStore {
  deviceStatus: DeviceStatus;
  telemetryBuffer: TelemetryMessage[];
  latest: TelemetryMessage | null;
  currentSession: FlightSession | null;
  wsConnected: boolean;
  faultLog: FaultLogEntry[];

  setDeviceStatus: (status: DeviceStatus) => void;
  pushTelemetry: (msg: TelemetryMessage) => void;
  setCurrentSession: (session: FlightSession | null) => void;
  setWsConnected: (connected: boolean) => void;
  pushFaultLog: (entry: FaultLogEntry) => void;
  reset: () => void;
}

export const useTelemetryStore = create<TelemetryStore>((set) => ({
  deviceStatus: 'OFFLINE',
  telemetryBuffer: [],
  latest: null,
  currentSession: null,
  wsConnected: false,
  faultLog: [],

  setDeviceStatus: (status) => set({ deviceStatus: status }),
  pushTelemetry: (msg) =>
    set((state) => ({
      latest: msg,
      telemetryBuffer: [...state.telemetryBuffer, msg].slice(-1200),
    })),
  setCurrentSession: (session) => set({ currentSession: session }),
  setWsConnected: (connected) => set({ wsConnected: connected }),
  pushFaultLog: (entry) =>
    set((state) => ({ faultLog: [entry, ...state.faultLog].slice(0, 100) })),
  reset: () =>
    set({ telemetryBuffer: [], latest: null, currentSession: null }),
}));
