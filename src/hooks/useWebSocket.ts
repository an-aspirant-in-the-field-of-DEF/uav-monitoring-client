import { useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import type { IMessage } from '@stomp/stompjs';
import { useTelemetryStore } from '../store/telemetryStore';
import type { TelemetryMessage, DeviceStatusMessage, SysState } from '../types/telemetry';

type WsMessage = TelemetryMessage | DeviceStatusMessage;

const SYS_STATE_LABEL: Record<SysState, 'NORMAL' | 'DEGRADED' | 'SAFE'> = {
  0: 'NORMAL',
  1: 'DEGRADED',
  2: 'SAFE',
};

export function useWebSocket(deviceId: string): void {
  const clientRef = useRef<Client | null>(null);
  const { pushTelemetry, setDeviceStatus, setWsConnected, pushFaultLog, latest } = useTelemetryStore.getState();
  const latestRef = useRef(latest);

  useEffect(() => {
    const unsubscribe = useTelemetryStore.subscribe((state) => {
      latestRef.current = state.latest;
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const store = useTelemetryStore.getState();

    // http: → ws:, https: → wss: 자동 변환
    const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const brokerURL = `${wsProtocol}//${window.location.host}/ws/stomp`;

    const client = new Client({
      brokerURL,
      reconnectDelay: 5000,
      debug: (msg) => console.log('[STOMP]', msg),
      onWebSocketError: (e) => console.error('[WS ERROR]', e),
      onConnect: () => {
        store.setWsConnected(true);

        client.subscribe('/topic/telemetry', (frame: IMessage) => {
          let msg: WsMessage;
          try {
            msg = JSON.parse(frame.body) as WsMessage;
          } catch {
            return;
          }

          if (msg.type === 'TELEMETRY') {
            const telemetry = msg as TelemetryMessage;
            if (telemetry.device_id !== deviceId) return;

            const prev = latestRef.current;
            if (prev !== null && prev.sys_state !== telemetry.sys_state) {
              const level = SYS_STATE_LABEL[telemetry.sys_state];
              useTelemetryStore.getState().pushFaultLog({
                time: telemetry.received_at,
                message: `sys_state changed: ${SYS_STATE_LABEL[prev.sys_state]} → ${level}`,
                level,
              });
            }

            useTelemetryStore.getState().pushTelemetry(telemetry);
          } else if (msg.type === 'DEVICE_STATUS') {
            const statusMsg = msg as DeviceStatusMessage;
            if (statusMsg.device_id !== deviceId) return;
            useTelemetryStore.getState().setDeviceStatus(statusMsg.status);
          }
        });
      },
      onDisconnect: () => {
        useTelemetryStore.getState().setWsConnected(false);
      },
      onStompError: () => {
        useTelemetryStore.getState().setWsConnected(false);
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      client.deactivate();
      useTelemetryStore.getState().setWsConnected(false);
      clientRef.current = null;
    };
  }, [deviceId]);

  void pushTelemetry;
  void setDeviceStatus;
  void setWsConnected;
  void pushFaultLog;
}
