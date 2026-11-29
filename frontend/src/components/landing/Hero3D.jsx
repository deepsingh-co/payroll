import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  PresentationControls,
  RoundedBox,
  Sparkles,
} from '@react-three/drei';

const C = {
  ink: '#312e81',
  indigo: '#6366f1',
  indigoSoft: '#c7d2fe',
  indigoPale: '#e0e7ff',
  emerald: '#10b981',
  emeraldSoft: '#6ee7b7',
  gold: '#fbbf24',
  goldLight: '#fde68a',
  line: '#e2e8f0',
};

const CONFETTI = Array.from({ length: 16 }, (_, index) => {
  const angle = (index / 16) * Math.PI * 2;
  const radius = 1.5 + (((index * 37) % 100) / 100) * 1.4;
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius * 0.85 + 0.35,
    z: (((index * 53) % 100) / 100) * 1.6 - 0.8,
    color: ['#6366f1', '#10b981', '#fbbf24', '#a5b4fc'][index % 4],
    size: 0.035 + (((index * 29) % 100) / 100) * 0.05,
    spin: 2 + (((index * 17) % 100) / 100) * 3,
  };
});

function Bar({ position, size, radius = 0.03, color, opacity = 1, emissive = false }) {
  return (
    <RoundedBox
      args={size}
      radius={Math.min(radius, size[0] / 2, size[1] / 2, size[2] / 2)}
      smoothness={3}
      position={position}
    >
      <meshStandardMaterial
        color={color}
        roughness={0.45}
        metalness={0.05}
        transparent={opacity < 1}
        opacity={opacity}
        emissive={emissive ? color : '#000000'}
        emissiveIntensity={emissive ? 0.25 : 0}
      />
    </RoundedBox>
  );
}

function Payslip({ runSignal, onRun, reducedMotion }) {
  const groupRef = useRef();
  const popStart = useRef(-10);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (runSignal > 0) popStart.current = performance.now();
  }, [runSignal]);

  useEffect(() => () => { document.body.style.cursor = 'auto'; }, []);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    const elapsed = (performance.now() - popStart.current) / 1000;
    const pop = elapsed < 0.7 ? Math.sin((elapsed / 0.7) * Math.PI) * 0.06 : 0;
    const targetScale = (hovered ? 1.025 : 1) + pop;
    const nextScale = group.scale.x + (targetScale - group.scale.x) * Math.min(1, delta * 9);
    group.scale.setScalar(nextScale);

    if (!reducedMotion) {
      const time = state.clock.elapsedTime;
      group.rotation.z = Math.sin(time * 0.5) * 0.015;
      group.position.y = 0.1 + Math.sin(time * 0.8) * 0.03;
    }
  });

  return (
    <group
      ref={groupRef}
      position={[0, 0.1, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onRun();
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <RoundedBox args={[2.7, 3.5, 0.18]} radius={0.22} smoothness={6}>
        <meshPhysicalMaterial
          color="#ffffff"
          roughness={0.18}
          metalness={0.03}
          clearcoat={1}
          clearcoatRoughness={0.16}
        />
      </RoundedBox>

      {/* Brand row */}
      <Bar position={[-0.99, 1.33, 0.12]} size={[0.34, 0.34, 0.06]} radius={0.09} color={C.indigo} />
      <Bar position={[-0.99, 1.33, 0.16]} size={[0.17, 0.055, 0.02]} radius={0.02} color="#ffffff" />
      <Bar position={[-0.33, 1.37, 0.12]} size={[0.72, 0.09, 0.03]} radius={0.04} color={C.ink} />
      <Bar position={[-0.45, 1.2, 0.12]} size={[0.46, 0.055, 0.03]} radius={0.025} color={C.indigoSoft} />

      {/* Amount block */}
      <Bar position={[-0.95, 0.78, 0.12]} size={[0.7, 0.07, 0.03]} radius={0.03} color={C.indigoSoft} />
      <Bar position={[-0.57, 0.44, 0.12]} size={[1.45, 0.24, 0.05]} radius={0.07} color={C.ink} />
      <Bar position={[0.86, 0.44, 0.12]} size={[0.48, 0.16, 0.04]} radius={0.06} color={C.emeraldSoft} emissive />

      {/* Divider */}
      <Bar position={[0, 0.16, 0.11]} size={[2.24, 0.012, 0.02]} radius={0.006} color={C.line} />

      {/* Chart */}
      <Bar position={[-0.95, -0.14, 0.12]} size={[0.62, 0.06, 0.03]} radius={0.025} color={C.indigoPale} />
      {[
        { x: -0.95, h: 0.3, color: C.indigoPale },
        { x: -0.53, h: 0.5, color: C.indigoPale },
        { x: -0.11, h: 0.38, color: C.indigoSoft },
        { x: 0.31, h: 0.66, color: C.indigo },
        { x: 0.73, h: 0.86, color: C.emerald },
      ].map((bar) => (
        <Bar
          key={bar.x}
          position={[bar.x, -0.95 + bar.h / 2, 0.12]}
          size={[0.28, bar.h, 0.05]}
          radius={0.06}
          color={bar.color}
        />
      ))}

      {/* Footer lines */}
      <Bar position={[-0.3, -1.2, 0.12]} size={[1.9, 0.07, 0.03]} radius={0.03} color={C.line} />
      <Bar position={[-0.55, -1.38, 0.12]} size={[1.4, 0.06, 0.03]} radius={0.025} color={C.indigoPale} />

      {/* Verified badge */}
      <mesh position={[0.98, -1.38, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.08, 40]} />
        <meshStandardMaterial color={C.emerald} roughness={0.35} metalness={0.1} emissive={C.emerald} emissiveIntensity={0.18} />
      </mesh>
      <mesh position={[0.89, -1.42, 0.22]} rotation={[0, 0, 0.72]}>
        <boxGeometry args={[0.065, 0.18, 0.035]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh position={[1.01, -1.34, 0.22]} rotation={[0, 0, -0.58]}>
        <boxGeometry args={[0.065, 0.33, 0.035]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
    </group>
  );
}

function Coin({ position, phase, scale = 1, reducedMotion }) {
  const groupRef = useRef();
  const [hovered, setHovered] = useState(false);

  useEffect(() => () => { document.body.style.cursor = 'auto'; }, []);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    group.rotation.y += delta * 0.55;
    if (!reducedMotion) {
      group.position.y = position[1] + Math.sin(state.clock.elapsedTime * 1.1 + phase) * 0.12;
    }

    const target = scale * (hovered ? 1.16 : 1);
    const next = group.scale.x + (target - group.scale.x) * Math.min(1, delta * 10);
    group.scale.setScalar(next);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 0.1, 48]} />
        <meshStandardMaterial
          color={C.gold}
          metalness={0.88}
          roughness={0.22}
          emissive="#b45309"
          emissiveIntensity={0.12}
        />
      </mesh>
      <mesh position={[0, 0, 0.056]}>
        <torusGeometry args={[0.27, 0.018, 10, 48]} />
        <meshStandardMaterial color={C.goldLight} metalness={0.8} roughness={0.26} />
      </mesh>
      <mesh position={[0, 0, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.065, 0.065, 0.02, 24]} />
        <meshStandardMaterial color={C.goldLight} metalness={0.8} roughness={0.26} />
      </mesh>
    </group>
  );
}

function Confetti({ runSignal }) {
  const groupRef = useRef();
  const startRef = useRef(-10);

  useEffect(() => {
    if (runSignal > 0) startRef.current = performance.now();
  }, [runSignal]);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    const elapsed = (performance.now() - startRef.current) / 1000;
    const active = elapsed >= 0 && elapsed < 1.1;
    group.visible = active;
    if (!active) return;

    const progress = elapsed / 1.1;
    const eased = 1 - (1 - progress) ** 3;

    group.children.forEach((child, index) => {
      const particle = CONFETTI[index];
      child.position.set(particle.x * eased, particle.y * eased, particle.z * eased);
      child.rotation.z = particle.spin * elapsed;
      child.scale.setScalar(1 - progress * 0.75);
      child.material.opacity = 1 - progress;
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {CONFETTI.map((particle, index) => (
        <mesh key={index}>
          <sphereGeometry args={[particle.size, 8, 8]} />
          <meshBasicMaterial color={particle.color} transparent opacity={1} />
        </mesh>
      ))}
    </group>
  );
}

function Composition({ runSignal, onRun, reducedMotion }) {
  const orbitRef = useRef();

  useFrame((state, delta) => {
    if (orbitRef.current && !reducedMotion) {
      orbitRef.current.rotation.z += delta * 0.05;
    }
  });

  return (
    <group>
      <group ref={orbitRef}>
        <mesh position={[0, 0, -1]}>
          <torusGeometry args={[2.5, 0.01, 8, 128]} />
          <meshBasicMaterial color="#a5b4fc" transparent opacity={0.55} />
        </mesh>
        <mesh position={[0, 0, -1.2]} rotation={[0, 0, 0.5]}>
          <torusGeometry args={[3.15, 0.008, 8, 128]} />
          <meshBasicMaterial color="#6ee7b7" transparent opacity={0.4} />
        </mesh>
      </group>

      <Payslip runSignal={runSignal} onRun={onRun} reducedMotion={reducedMotion} />

      <Coin position={[-1.85, 1.25, 0.75]} phase={0} scale={0.85} reducedMotion={reducedMotion} />
      <Coin position={[1.72, 1.55, 0.35]} phase={1.7} scale={0.58} reducedMotion={reducedMotion} />
      <Coin position={[1.78, -1.2, 0.9]} phase={3.1} scale={0.78} reducedMotion={reducedMotion} />
      <Coin position={[-1.95, -1.35, 0.2]} phase={4.4} scale={0.5} reducedMotion={reducedMotion} />

      <Float speed={reducedMotion ? 0 : 1.4} rotationIntensity={reducedMotion ? 0 : 0.4} floatIntensity={reducedMotion ? 0 : 0.5}>
        <mesh position={[-2.35, -0.35, 0.6]}>
          <icosahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#818cf8" roughness={0.3} metalness={0.2} />
        </mesh>
      </Float>
      <Float speed={reducedMotion ? 0 : 1.1} rotationIntensity={reducedMotion ? 0 : 0.3} floatIntensity={reducedMotion ? 0 : 0.4}>
        <mesh position={[2.4, -0.1, -0.2]}>
          <icosahedronGeometry args={[0.12, 0]} />
          <meshStandardMaterial color="#34d399" roughness={0.3} metalness={0.2} />
        </mesh>
      </Float>

      <Sparkles
        count={28}
        scale={[7, 6, 3]}
        size={2.2}
        speed={reducedMotion ? 0 : 0.25}
        color="#818cf8"
        opacity={0.55}
      />

      <Confetti runSignal={runSignal} />
    </group>
  );
}

export default function Hero3D({ runSignal = 0, onRun, reducedMotion = false }) {
  return (
    <Canvas
      dpr={[1, 1.6]}
      camera={{ position: [0, 0.2, 9], fov: 36 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 6]} intensity={2.1} color="#ffffff" />
      <directionalLight position={[-5, -3, 2]} intensity={0.9} color="#a5b4fc" />

      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2.6} position={[0, 4, 3]} scale={[9, 3, 1]} color="#ffffff" />
        <Lightformer intensity={1.8} position={[-5, 1, 1]} scale={[3, 6, 1]} color="#c7d2fe" />
        <Lightformer intensity={1.4} position={[5, -1, 1]} scale={[3, 6, 1]} color="#a7f3d0" />
      </Environment>

      <PresentationControls
        global
        snap
        speed={1.2}
        damping={0.18}
        rotation={[0.04, -0.22, 0]}
        polar={[-0.22, 0.28]}
        azimuth={[-0.55, 0.55]}
        cursor={false}
      >
        <Float
          speed={reducedMotion ? 0 : 1.1}
          rotationIntensity={reducedMotion ? 0 : 0.12}
          floatIntensity={reducedMotion ? 0 : 0.35}
        >
          <Composition runSignal={runSignal} onRun={onRun} reducedMotion={reducedMotion} />
        </Float>
      </PresentationControls>

      <ContactShadows
        position={[0, -2.35, 0]}
        scale={9}
        blur={3}
        opacity={0.28}
        far={4.5}
        color="#4338ca"
        frames={1}
        resolution={256}
      />
    </Canvas>
  );
}
