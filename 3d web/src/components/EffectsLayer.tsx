'use client';

import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function ParticleCloud({ color }: { color: string }) {
  const ref = useRef<THREE.Points>(null);
  const particleCount = 800;
  
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
  }

  // Smooth color transition logic
  const materialRef = useRef<any>(null);
  const targetColor = new THREE.Color(color);

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.x -= delta / 15;
      ref.current.rotation.y -= delta / 20;
    }
    if (materialRef.current) {
      materialRef.current.color.lerp(targetColor, 0.05);
    }
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        ref={materialRef}
        transparent
        color={color}
        size={0.06}
        sizeAttenuation={true}
        depthWrite={false}
        opacity={0.6}
        blending={THREE.AdditiveBlending}
      />
    </Points>
  );
}

export default function EffectsLayer() {
  const [themeColor, setThemeColor] = useState('#10b981'); // Initial green for Football

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: 'body',
      start: 'top top',
      end: 'max',
      onUpdate: (self) => {
        const frame = 1 + self.progress * 149;
        if (frame < 47) setThemeColor('#10b981'); // Football Green
        else if (frame >= 47 && frame < 110) setThemeColor('#3b82f6'); // Volleyball Blue
        else if (frame >= 110 && frame < 130) setThemeColor('#6366f1'); // Badminton Indigo/Purple
        else setThemeColor('#ef4444'); // Cricket Red
      }
    });
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-full z-10 pointer-events-none mix-blend-screen transition-colors duration-1000">
      {/* Dynamic Colored Vignette/Glow overlay */}
      <div 
        className="absolute inset-0 opacity-30 transition-colors duration-1000 mix-blend-color" 
        style={{ background: `radial-gradient(circle at center, transparent 30%, ${themeColor} 150%)` }}
      />
      <Canvas 
        camera={{ position: [0, 0, 5], fov: 60 }}
        dpr={[1, 1.5]} // Extremely important for performance on high-DPI screens
        performance={{ min: 0.5 }}
      >
        {/* Removed lights as PointMaterial is unlit and lights add overhead */}
        <ParticleCloud color={themeColor} />
      </Canvas>
    </div>
  );
}
