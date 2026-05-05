import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useTelemetryStore } from '../../store/telemetryStore';

const DEFAULT_LAT = 37.5665;
const DEFAULT_LON = 126.978;

function createDroneIcon(heading: number): L.DivIcon {
  return L.divIcon({
    className: '',
    html: `<div style="
      width:0; height:0;
      border-left:7px solid transparent;
      border-right:7px solid transparent;
      border-bottom:18px solid #00FF41;
      transform:rotate(${heading}deg);
      transform-origin:center center;
      filter:drop-shadow(0 0 6px rgba(0,255,65,0.9)) drop-shadow(0 0 2px rgba(0,255,65,0.6));
    "></div>`,
    iconSize: [14, 18],
    iconAnchor: [7, 9],
  });
}

const MapCenterUpdater: React.FC<{ lat: number; lon: number }> = ({ lat, lon }) => {
  const map = useMap();
  useEffect(() => { map.setView([lat, lon]); }, [lat, lon, map]);
  return null;
};

const TacticalOverlay: React.FC = () => (
  <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 500 }}>
    <div style={{ position: 'absolute', top: 6, left: 8, fontSize: 8, letterSpacing: '0.2em', color: 'rgba(0,255,65,0.5)', fontFamily: 'Share Tech Mono, monospace' }}>
      FLIGHT PATH
    </div>
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} viewBox="0 0 100 100" preserveAspectRatio="none">
      <polyline points="0,8 0,0 8,0"          fill="none" stroke="rgba(0,255,65,0.55)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <polyline points="92,0 100,0 100,8"      fill="none" stroke="rgba(0,255,65,0.55)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <polyline points="0,92 0,100 8,100"      fill="none" stroke="rgba(0,255,65,0.55)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <polyline points="100,92 100,100 92,100" fill="none" stroke="rgba(0,255,65,0.55)" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
      <line x1="50" y1="46" x2="50" y2="54" stroke="rgba(0,255,65,0.25)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      <line x1="46" y1="50" x2="54" y2="50" stroke="rgba(0,255,65,0.25)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
      <circle cx="50" cy="50" r="2" fill="none" stroke="rgba(0,255,65,0.2)" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
    </svg>
  </div>
);

interface MapSnapshot {
  lat: number;
  lon: number;
  heading: number;
  path: [number, number][];
}

/**
 * FlightMap — 타이머 기반 500ms 갱신
 * Zustand 구독 없음 → 50ms 리렌더 없음
 * Leaflet setView / polyline 재계산 횟수 10x 감소
 */
const FlightMap: React.FC = () => {
  const [snap, setSnap] = useState<MapSnapshot>({
    lat: DEFAULT_LAT, lon: DEFAULT_LON, heading: 0, path: [],
  });

  useEffect(() => {
    const tick = () => {
      const { latest, telemetryBuffer } = useTelemetryStore.getState();
      setSnap({
        lat:     latest?.lat     ?? DEFAULT_LAT,
        lon:     latest?.lon     ?? DEFAULT_LON,
        heading: latest?.heading ?? 0,
        // 경로 포인트 최대 300개로 제한 (시각적으로 충분)
        path: telemetryBuffer
          .filter((_, i) => i % 4 === 0)
          .map((p) => [p.lat, p.lon]),
      });
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, []);

  const droneIcon = createDroneIcon(snap.heading);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, filter: 'brightness(0.82) saturate(0.35) hue-rotate(95deg)' }}>
        <MapContainer center={[snap.lat, snap.lon]} zoom={14} style={{ width: '100%', height: '100%' }} zoomControl>
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
            maxZoom={19}
          />
          <MapCenterUpdater lat={snap.lat} lon={snap.lon} />
          {snap.path.length > 1 && (
            <Polyline positions={snap.path} color="#00FF41" weight={1.5} opacity={0.9} />
          )}
          <Marker position={[snap.lat, snap.lon]} icon={droneIcon} />
        </MapContainer>
      </div>
      <TacticalOverlay />
    </div>
  );
};

export default React.memo(FlightMap);
