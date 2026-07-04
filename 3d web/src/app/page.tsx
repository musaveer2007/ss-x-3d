'use client';

import React, { useRef } from 'react';
import CanvasSequence from '@/components/CanvasSequence';
import EffectsLayer from '@/components/EffectsLayer';
import ShopSection from '@/components/ShopSection';
import Navigation from '@/components/Navigation';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const totalFrames = 150;

  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useGSAP(() => {
    const wrapper = document.querySelector('.sections-wrapper');
    const sections = gsap.utils.toArray('.story-section');
    
    // Create a master frame-based state machine timeline
    const tl = gsap.timeline({ paused: true });
    tlRef.current = tl;

    // Keep the pinning behavior via a separate ScrollTrigger
    ScrollTrigger.create({
      trigger: wrapper,
      start: 'top top',
      end: '+=2000%', // Compressed scroll distance
      pin: true,
      onUpdate: (self) => {
        window.dispatchEvent(new CustomEvent('scrollProgress', { detail: self.progress }));
      }
    });

    // Force timeline to perfectly map 0 to 149 units (representing exactly frames 1 to 150)
    tl.to({}, { duration: 149 });

    // --- FRAME RULES ---
    // Frame 1-49: Football
    tl.fromTo(sections[0].querySelectorAll('.shop-animate-item'),
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 2, stagger: 0.5 }, 0);
      
    // Keep Football active until transformation to Volleyball is complete at Frame 50
    // Switch starts precisely at 50
    tl.to(sections[0].querySelector('.content-inner'), 
      { opacity: 0, y: -50, duration: 2 }, 48);

    tl.to(wrapper, { y: '-100vh', duration: 2, ease: 'power2.inOut' }, 50);

    // Volleyball fades in after wrapper moves
    tl.fromTo(sections[1].querySelectorAll('.shop-animate-item'),
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 2, stagger: 0.5 }, 52);

    // Keep Volleyball active until Shuttlecock is completely formed at Frame 119
    // Switch starts precisely at 119
    tl.to(sections[1].querySelector('.content-inner'), 
      { opacity: 0, y: -50, duration: 2 }, 117);

    tl.to(wrapper, { y: '-200vh', duration: 2, ease: 'power2.inOut' }, 119);

    // Badminton fades in after wrapper moves
    tl.fromTo(sections[2].querySelectorAll('.shop-animate-item'),
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 2, stagger: 0.5 }, 121);

    // Keep Badminton active until Cricket Ball is completely formed at Frame 138
    // Switch starts precisely at 138
    tl.to(sections[2].querySelector('.content-inner'), 
      { opacity: 0, y: -50, duration: 2 }, 136);

    tl.to(wrapper, { y: '-300vh', duration: 2, ease: 'power2.inOut' }, 138);

    // Cricket fades in after wrapper moves
    tl.fromTo(sections[3].querySelectorAll('.shop-animate-item'),
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 2, stagger: 0.5 }, 140);
      
    // Remove the early fade out for Cricket so it remains visible at the end of the scroll
    // tl.to(sections[3].querySelector('.content-inner'), { opacity: 0, y: -50, duration: 2 }, 147);

    // Refresh GSAP to ensure everything is synced
    ScrollTrigger.refresh();
  }, { scope: containerRef });

  React.useEffect(() => {
    const handleFrameChange = (e: any) => {
      if (tlRef.current) {
        tlRef.current.time(e.detail - 1);
      }
    };
    window.addEventListener('frameChange', handleFrameChange);
    return () => window.removeEventListener('frameChange', handleFrameChange);
  }, []);

  return (
    <main ref={containerRef} className="relative w-full bg-black text-white">
      {/* Background Frame Renderer */}
      <CanvasSequence totalFrames={totalFrames} />
      
      {/* 3D Particle Effects */}
      <EffectsLayer />
      
      {/* Side Navigation */}
      <Navigation />

      {/* Foreground Scrolling Content */}
      <div className="relative z-20 w-full sections-wrapper">
        {/* Section 1: Football Shop */}
        <section className="story-section w-full h-screen flex flex-col justify-center items-start">
          <div className="content-inner w-full">
            <ShopSection 
              title="Football Collection"
              subtitle="Precision gear for the modern player."
              products={[
                { name: 'Phantom VSN Elite', price: '$275.00', imageColor: 'bg-green-600' },
                { name: 'Match Pro Football', price: '$120.00', imageColor: 'bg-green-700' },
                { name: 'Vapor Lite Shin Guards', price: '$45.00', imageColor: 'bg-green-800' },
              ]}
              align="left"
            />
          </div>
        </section>

        {/* Section 2: Volleyball Shop */}
        <section className="story-section w-full h-screen flex flex-col justify-center items-end">
          <div className="content-inner w-full">
            <ShopSection 
              title="Volleyball Pro Shop"
              subtitle="Dominate the net with elite equipment."
              products={[
                { name: 'AeroSpike Pro Shoes', price: '$150.00', imageColor: 'bg-blue-600' },
                { name: 'Official Tourney Ball', price: '$85.00', imageColor: 'bg-blue-700' },
                { name: 'Impact Knee Pads', price: '$35.00', imageColor: 'bg-blue-800' },
              ]}
              align="right"
            />
          </div>
        </section>

        {/* Section 3: Badminton Shop */}
        <section className="story-section w-full h-screen flex flex-col justify-center items-start">
          <div className="content-inner w-full">
            <ShopSection 
              title="Badminton Essentials"
              subtitle="Lightweight power for rapid rallies."
              products={[
                { name: 'AstroX 99 Racket', price: '$240.00', imageColor: 'bg-indigo-600' },
                { name: 'AeroBite Shuttlecocks', price: '$30.00', imageColor: 'bg-indigo-700' },
                { name: 'Court Control Shoes', price: '$130.00', imageColor: 'bg-indigo-800' },
              ]}
              align="left"
            />
          </div>
        </section>

        {/* Section 4: Cricket Shop */}
        <section className="story-section w-full h-screen flex flex-col justify-center items-center">
          <div className="content-inner w-full">
            <ShopSection 
              title="Cricket Armory"
              subtitle="Unleash your batting potential."
              products={[
                { name: 'Kashmir Willow Bat', price: '$350.00', imageColor: 'bg-red-600' },
                { name: 'Pro Test Ball', price: '$40.00', imageColor: 'bg-red-700' },
                { name: 'Impact Batting Gloves', price: '$65.00', imageColor: 'bg-red-800' },
              ]}
              align="center"
            />
          </div>
        </section>
        
        {/* Extra space at the bottom to allow scrolling completely through the final pin */}
        <div className="h-[50vh] w-full" />
      </div>
    </main>
  );
}
