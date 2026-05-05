import axiosInstance from './axios';
import type { Device, DeviceStatus } from '../types/telemetry';

export async function getDevices(): Promise<Device[]> {
  const res = await axiosInstance.get<Device[]>('/api/devices');
  return res.data;
}

export async function getDeviceStatus(deviceId: string): Promise<{ status: DeviceStatus }> {
  const res = await axiosInstance.get<{ status: DeviceStatus }>(`/api/devices/${deviceId}/status`);
  return res.data;
}
