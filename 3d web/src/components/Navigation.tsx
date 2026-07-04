'use client';

import React, { useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CircleDot } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Navigation() {
  const [activeSection, setActiveSection] = useState(0);

  React.useEffect(() => {
    const handleFrameChange = (e: any) => {
      const frame = e.detail;
      let index = 0;
      if (frame >= 138) index = 3;
      else if (frame >= 119) index = 2;
      else if (frame >= 50) index = 1;
      
      setActiveSection(index);
    };

    window.addEventListener('frameChange', handleFrameChange);
    return () => window.removeEventListener('frameChange', handleFrameChange);
  }, []);

  const handleNavClick = (index: number) => {
    let pinDistance = document.body.scrollHeight - window.innerHeight;
    
    // Dynamically find the pin ScrollTrigger for accurate scroll mapping
    const triggers = ScrollTrigger.getAll();
    const pinTrigger = triggers.find(t => t.pin && t.trigger?.classList.contains('sections-wrapper'));
    
    if (pinTrigger) {
      pinDistance = pinTrigger.end - pinTrigger.start;
    }
    
    let targetFrame = 1;
    // Target frames are chosen right after the new category finishes fading in
    if (index === 1) targetFrame = 55;
    if (index === 2) targetFrame = 124;
    if (index === 3) targetFrame = 144;
    
    const progress = (targetFrame - 1) / 149;
    const targetScroll = progress * pinDistance;
    
    window.scrollTo({
      top: targetScroll,
      behavior: 'smooth'
    });
  };

  const navItems = [
    { label: 'Football', color: 'bg-green-500' },
    { label: 'Volleyball', color: 'bg-blue-500' },
    { label: 'Badminton', color: 'bg-indigo-500' },
    { label: 'Cricket', color: 'bg-red-500' }
  ];

  return (
    <div className="fixed right-8 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-6">
      {navItems.map((item, index) => (
        <div 
          key={index} 
          onClick={() => handleNavClick(index)}
          className="group relative flex items-center justify-end cursor-pointer"
        >
          {/* Label Tooltip */}
          <span className={`absolute right-10 px-3 py-1 rounded bg-white/10 backdrop-blur-md text-white text-sm font-medium transition-all duration-300 ${activeSection === index ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4 group-hover:opacity-100 group-hover:translate-x-0'}`}>
            {item.label}
          </span>
          
          {/* Dot Indicator */}
          <div className={`w-3 h-3 rounded-full transition-all duration-300 ${activeSection === index ? item.color + ' scale-150 shadow-[0_0_15px_rgba(255,255,255,0.5)]' : 'bg-white/30 hover:bg-white/60'}`} />
        </div>
      ))}
    </div>
  );
}
