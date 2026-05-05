/**
 * DroneView3D — Fixed-Wing UAV (Predator-style)
 *
 * Performance optimizations applied:
 *  - JSX material syntax: R3F updates in-place, no per-render object allocation (GC 제거)
 *  - frameloop="demand" + Invalidator: 데이터 변경 시에만 렌더 (~20fps vs 60fps)
 *  - rotation.order set once via useEffect (per-frame 불필요 연산 제거)
 *  - antialias: false, powerPreference: 'high-performance'
 */

import React, { useRef, useMemo, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useTelemetryStore } from '../../store/telemetryStore';

// ─── palette ────────────────────────────────────────────
const C_BODY   = '#001a08';
const C_ACCENT = '#00FF41';
const C_DIM    = '#001408';

// ─── helper: mesh + edge outline pair ───────────────────
// JSX material 문법 사용 — R3F가 in-place 업데이트, 매 렌더마다 new Material() 없음
const EdgeMesh: React.FC<{
  geo: THREE.BufferGeometry;
  emissive?: number;
  lineOpacity?: number;
}> = ({ geo, emissive = 0.15, lineOpacity = 1 }) => {
  const edges = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  return (
    <>
      <mesh geometry={geo}>
        <meshStandardMaterial
          color={C_BODY}
          emissive={C_ACCENT}
          emissiveIntensity={emissive}
          roughness={0.55}
          metalness={0.35}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={C_ACCENT} transparent={lineOpacity < 1} opacity={lineOpacity} />
      </lineSegments>
    </>
  );
};

// ─── Pusher propeller ───────────────────────────────────
const PusherProp: React.FC<{ z: number }> = ({ z }) => {
  const ref      = useRef<THREE.Group>(null);
  const discGeo  = useMemo(() => new THREE.CylinderGeometry(0.42, 0.42, 0.018, 18), []);
  const bladeGeo = useMemo(() => new THREE.BoxGeometry(0.78, 0.018, 0.12), []);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.z -= dt * 10;
  });

  return (
    <group ref={ref} position={[0, 0, z]}>
      <mesh geometry={discGeo} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial
          color={C_DIM} emissive={C_ACCENT} emissiveIntensity={0.4}
          transparent opacity={0.45} side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={bladeGeo}>
        <meshStandardMaterial color={C_DIM} emissive={C_ACCENT} emissiveIntensity={0.55} />
      </mesh>
      <mesh geometry={bladeGeo} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color={C_DIM} emissive={C_ACCENT} emissiveIntensity={0.55} />
      </mesh>
    </group>
  );
};

// ─── Fixed-Wing UAV body ─────────────────────────────────
const FixedWingBody: React.FC = () => {
  const noseGeo     = useMemo(() => new THREE.BoxGeometry(0.52, 0.40, 0.95), []);
  const bodyGeo     = useMemo(() => new THREE.BoxGeometry(0.62, 0.50, 2.10), []);
  const boomGeo     = useMemo(() => new THREE.BoxGeometry(0.26, 0.22, 1.65), []);
  const ballGeo     = useMemo(() => new THREE.SphereGeometry(0.18, 10, 8), []);
  const ballEdge    = useMemo(() => new THREE.EdgesGeometry(ballGeo), [ballGeo]);
  const nacelleGeo  = useMemo(() => new THREE.CylinderGeometry(0.14, 0.12, 0.52, 10), []);
  const nacelleEdge = useMemo(() => new THREE.EdgesGeometry(nacelleGeo), [nacelleGeo]);
  const spinnerGeo  = useMemo(() => new THREE.ConeGeometry(0.09, 0.22, 8), []);
  const spinnerEdge = useMemo(() => new THREE.EdgesGeometry(spinnerGeo), [spinnerGeo]);
  const wingGeo     = useMemo(() => new THREE.BoxGeometry(6.20, 0.068, 0.92), []);
  const wingRootGeo = useMemo(() => new THREE.BoxGeometry(1.70, 0.105, 0.88), []);
  const hStabGeo    = useMemo(() => new THREE.BoxGeometry(2.30, 0.06, 0.46), []);
  const vFinGeo     = useMemo(() => new THREE.BoxGeometry(0.06, 0.78, 0.44), []);

  const NOSE_Z    = -1.75;
  const BODY_Z    = -0.40;
  const BOOM_Z    = +1.25;
  const TAIL_Z    = +2.10;
  const WING_Y    = +0.18;
  const WING_Z    = -0.30;
  const FIN_ANGLE = Math.PI / 5.5;

  return (
    <>
      <group position={[0, 0, NOSE_Z]}><EdgeMesh geo={noseGeo} emissive={0.16} /></group>
      <group position={[0, 0, BODY_Z]}><EdgeMesh geo={bodyGeo} emissive={0.18} /></group>
      <group position={[0, -0.04, BOOM_Z]}><EdgeMesh geo={boomGeo} emissive={0.13} /></group>

      {/* FLIR sensor ball */}
      <group position={[0, -0.28, -2.05]}>
        <mesh geometry={ballGeo}>
          <meshStandardMaterial color={C_DIM} emissive={C_ACCENT} emissiveIntensity={0.35} transparent opacity={0.85} />
        </mesh>
        <lineSegments geometry={ballEdge}>
          <lineBasicMaterial color={C_ACCENT} transparent opacity={0.7} />
        </lineSegments>
      </group>

      {/* engine nacelle */}
      <group position={[0, -0.04, 1.98]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh geometry={nacelleGeo}>
          <meshStandardMaterial color={C_BODY} emissive={C_ACCENT} emissiveIntensity={0.28} roughness={0.55} metalness={0.35} />
        </mesh>
        <lineSegments geometry={nacelleEdge}>
          <lineBasicMaterial color={C_ACCENT} />
        </lineSegments>
      </group>

      {/* spinner cone */}
      <group position={[0, -0.04, 2.34]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh geometry={spinnerGeo}>
          <meshStandardMaterial color={C_BODY} emissive={C_ACCENT} emissiveIntensity={0.45} roughness={0.55} metalness={0.35} />
        </mesh>
        <lineSegments geometry={spinnerEdge}>
          <lineBasicMaterial color={C_ACCENT} />
        </lineSegments>
      </group>

      <PusherProp z={2.30} />

      {/* main wing */}
      <group position={[0, WING_Y, WING_Z]}>
        <EdgeMesh geo={wingGeo} emissive={0.14} />
        <EdgeMesh geo={wingRootGeo} emissive={0.12} />
      </group>

      {/* horizontal stabilizer */}
      <group position={[0, 0, TAIL_Z]}><EdgeMesh geo={hStabGeo} emissive={0.13} /></group>

      {/* V-tail fins */}
      <group position={[-0.24, 0.26, TAIL_Z]} rotation={[0, 0, +FIN_ANGLE]}>
        <EdgeMesh geo={vFinGeo} emissive={0.17} />
      </group>
      <group position={[+0.24, 0.26, TAIL_Z]} rotation={[0, 0, -FIN_ANGLE]}>
        <EdgeMesh geo={vFinGeo} emissive={0.17} />
      </group>
    </>
  );
};

// ─── UAVGroup — rotation.order 최초 1회만 설정 ───────────
const UAVGroup: React.FC<{ roll: number; pitch: number; heading: number }> = ({ roll, pitch, heading }) => {
  const ref = useRef<THREE.Group>(null);

  // rotation.order 는 초기화 시 1회만 설정 (per-frame 불필요)
  useEffect(() => {
    if (ref.current) ref.current.rotation.order = 'YXZ';
  }, []);

  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.y = (-heading * Math.PI) / 180;
    ref.current.rotation.x = (pitch   * Math.PI) / 180;
    ref.current.rotation.z = (-roll   * Math.PI) / 180;
  });

  return (
    <group ref={ref}>
      <FixedWingBody />
    </group>
  );
};

// ─── Invalidator — demand 모드에서 데이터 변경 시 렌더 트리거
const Invalidator: React.FC<{ roll: number; pitch: number; heading: number }> = ({ roll, pitch, heading }) => {
  const { invalidate } = useThree();
  useEffect(() => { invalidate(); }, [roll, pitch, heading, invalidate]);
  return null;
};

// ─── SingleView ──────────────────────────────────────────
type CamCfg = { position: [number, number, number]; up: [number, number, number] };

const CAM: Record<string, CamCfg> = {
  'TOP VIEW':   { position: [0, 14, 0],  up: [0, 0, -1] },
  'FRONT VIEW': { position: [0, 0, -14], up: [0, 1,  0] },
  'SIDE VIEW':  { position: [14, 0, 0],  up: [0, 1,  0] },
};

const SingleView: React.FC<{
  label: string;
  axis: string;
  roll: number;
  pitch: number;
  heading: number;
}> = ({ label, axis, roll, pitch, heading }) => {
  const cam = CAM[label];

  return (
    <div style={{ background: 'var(--bg2)', position: 'relative', overflow: 'hidden' }}>
      {/* radial glow */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at center, rgba(0,255,65,0.05) 0%, transparent 70%)' }} />
      <span style={{ position: 'absolute', top: 8, left: 10, zIndex: 2, pointerEvents: 'none',
        fontSize: 9, letterSpacing: '0.2em', color: 'var(--green-dim)', opacity: 0.6 }}>
        {label}
      </span>
      <span style={{ position: 'absolute', bottom: 8, right: 10, zIndex: 2, pointerEvents: 'none',
        fontSize: 9, letterSpacing: '0.12em', color: 'var(--green-dim)', opacity: 0.4 }}>
        {axis}
      </span>
      <div style={{ position: 'absolute', left: 0, right: 0, height: 1, top: '50%',
        background: 'rgba(0,255,65,0.1)', zIndex: 2, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: 0, bottom: 0, width: 1, left: '50%',
        background: 'rgba(0,255,65,0.1)', zIndex: 2, pointerEvents: 'none' }} />

      <Canvas
        orthographic
        frameloop="demand"
        camera={{ position: cam.position, up: cam.up, zoom: 42 }}
        style={{ width: '100%', height: '100%', display: 'block' }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => gl.setClearColor(0x020f03, 1)}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[4, 8, -4]} intensity={1.4} color="#a0ffc0" />
        <pointLight position={[-6, -4, 6]} intensity={0.3} color="#00C032" />
        <UAVGroup roll={roll} pitch={pitch} heading={heading} />
        <Invalidator roll={roll} pitch={pitch} heading={heading} />
      </Canvas>
    </div>
  );
};

// ─── Public component — 스토어 직접 구독, props 없음 ────
const DroneView3D: React.FC = () => {
  const latest  = useTelemetryStore((s) => s.latest);
  const roll    = latest?.roll    ?? 0;
  const pitch   = latest?.pitch   ?? 0;
  const heading = latest?.heading ?? 0;

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr 1fr',
        gap: 1,
        background: 'var(--border)',
        height: '100%',
      }}
    >
      <SingleView label="TOP VIEW"   axis="HEADING" roll={roll} pitch={pitch} heading={heading} />
      <SingleView label="FRONT VIEW" axis="ROLL"    roll={roll} pitch={pitch} heading={heading} />
      <SingleView label="SIDE VIEW"  axis="PITCH"   roll={roll} pitch={pitch} heading={heading} />
    </div>
  );
};

export default React.memo(DroneView3D);
