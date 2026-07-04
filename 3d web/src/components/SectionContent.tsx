'use client';

import React, { useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface SectionContentProps {
  title: string;
  subtitle: string;
  features: string[];
  align?: 'left' | 'right' | 'center';
}

export default function SectionContent({ title, subtitle, features, align = 'left' }: SectionContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = containerRef.current;
    if (!el) return;

    // We animate the text content when this section comes into view
    gsap.fromTo(
      el.querySelectorAll('.animate-item'),
      { y: 50, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.1,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 60%',
          end: 'bottom 40%',
          toggleActions: 'play reverse play reverse',
        }
      }
    );
  }, { scope: containerRef });

  const getAlignmentClass = () => {
    if (align === 'right') return 'items-end text-right ml-auto';
    if (align === 'center') return 'items-center text-center mx-auto';
    return 'items-start text-left mr-auto';
  };

  return (
    <div ref={containerRef} className={`w-full max-w-3xl flex flex-col justify-center h-screen px-8 md:px-24 ${getAlignmentClass()}`}>
      <h2 className="animate-item text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 tracking-tighter uppercase mb-2">
        {title}
      </h2>
      <p className="animate-item text-2xl md:text-4xl text-gray-300 font-light tracking-wide mb-12">
        {subtitle}
      </p>

      <div className={`animate-item flex flex-wrap gap-4 mt-8 ${align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start'}`}>
        {features.map((feature, i) => (
          <div key={i} className="glass-panel px-6 py-4 rounded-xl text-lg font-medium text-white shadow-2xl backdrop-blur-md bg-white/5 border border-white/10 hover:bg-white/10 transition-colors">
            {feature}
          </div>
        ))}
      </div>
    </div>
  );
}
