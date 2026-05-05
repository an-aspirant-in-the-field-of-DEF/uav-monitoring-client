import React, { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Plane } from '@react-three/drei';
import * as THREE from 'three';
import { useTelemetryStore } from '../../store/telemetryStore';

interface HorizonSceneProps {
  roll: number;
  pitch: number;
}

const HorizonScene: React.FC<HorizonSceneProps> = ({ roll, pitch }) => {
  const groupRef    = useRef<THREE.Group>(null);
  const rollRad     = (roll  * Math.PI) / 180;
  const pitchOffset = (pitch / 90) * 1.5;

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.z = -rollRad;
      groupRef.current.position.y = pitchOffset;
    }
  });

  return (
    <>
      <Plane args={[10, 5]} position={[0,  2.5, -1]}><meshBasicMaterial color="#001a08" /></Plane>
      <Plane args={[10, 5]} position={[0, -2.5, -1]}><meshBasicMaterial color="#0a1a05" /></Plane>
      <group ref={groupRef}>
        <Plane args={[10, 5]} position={[0,  2.5, -0.5]}><meshBasicMaterial color="#001a08" /></Plane>
        <Plane args={[10, 5]} position={[0, -2.5, -0.5]}><meshBasicMaterial color="#0a1a05" /></Plane>
        <Plane args={[10, 0.02]} position={[0, 0, -0.4]}><meshBasicMaterial color="#00FF41" /></Plane>
        <Plane args={[4, 0.012]} position={[0,  0.5, -0.3]}><meshBasicMaterial color="#00801A" transparent opacity={0.5} /></Plane>
        <Plane args={[4, 0.012]} position={[0, -0.5, -0.3]}><meshBasicMaterial color="#00801A" transparent opacity={0.5} /></Plane>
      </group>
      <Plane args={[0.8, 0.025]} position={[-0.6, 0, 1]}><meshBasicMaterial color="#00FF41" /></Plane>
      <Plane args={[0.8, 0.025]} position={[ 0.6, 0, 1]}><meshBasicMaterial color="#00FF41" /></Plane>
      <Plane args={[0.025, 0.18]} position={[0, -0.09, 1]}><meshBasicMaterial color="#00FF41" /></Plane>
    </>
  );
};

// frameloop="demand" — 데이터 변화 시에만 렌더 (60fps 상시 렌더 제거)
const HorizonInvalidator: React.FC<{ roll: number; pitch: number }> = ({ roll, pitch }) => {
  const { invalidate } = useThree();
  useEffect(() => { invalidate(); }, [roll, pitch, invalidate]);
  return null;
};

const ArtificialHorizon: React.FC = () => {
  const roll  = useTelemetryStore((s) => s.latest?.roll  ?? 0);
  const pitch = useTelemetryStore((s) => s.latest?.pitch ?? 0);

  return (
    <div style={{ width: '100%', height: '130px', background: 'var(--bg2)', position: 'relative', overflow: 'hidden' }}>
      <Canvas
        frameloop="demand"
        camera={{ position: [0, 0, 3], fov: 60 }}
        style={{ width: '100%', height: '100%' }}
        gl={{ antialias: false, powerPreference: 'high-performance' }}
      >
        <HorizonScene roll={roll} pitch={pitch} />
        <HorizonInvalidator roll={roll} pitch={pitch} />
      </Canvas>
      <div style={{ position: 'absolute', top: 8, left: 10, fontSize: 9, letterSpacing: '0.2em', color: 'var(--green-dim)', opacity: 0.6 }}>
        ARTIFICIAL HORIZON
      </div>
      <div style={{ position: 'absolute', bottom: 8, left: 10, fontSize: 9, letterSpacing: '0.1em', color: 'var(--green)', opacity: 0.7 }}>
        R: {roll.toFixed(1)}° &nbsp; P: {pitch.toFixed(1)}°
      </div>
    </div>
  );
};

export default React.memo(ArtificialHorizon);
