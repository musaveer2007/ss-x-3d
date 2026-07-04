'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface CanvasSequenceProps {
  totalFrames: number;
  onFrameUpdate?: (frame: number) => void;
}

export default function CanvasSequence({ totalFrames, onFrameUpdate }: CanvasSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<HTMLImageElement[]>([]);
  const frameRef = useRef({ current: 1 });

  useEffect(() => {
    // Preload images
    const loadedImages: HTMLImageElement[] = [];
    let loadedCount = 0;

    for (let i = 1; i <= totalFrames; i++) {
      const img = new Image();
      // ezgif-frame-001.png to ezgif-frame-150.png
      const frameNumber = i.toString().padStart(3, '0');
      img.src = `/frames/ezgif-frame-${frameNumber}.png`;
      
      img.onload = () => {
        loadedCount++;
        if (loadedCount === totalFrames) {
          // Initial draw once all are loaded
          drawFrame(1);
        }
      };
      loadedImages.push(img);
    }
    
    setImages(loadedImages);

    return () => {
      loadedImages.forEach(img => {
        img.src = '';
      });
    };
  }, [totalFrames]);

  const setCanvasSize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Set internal resolution to match screen
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    // Redraw immediately after resize
    drawFrame(frameRef.current.current);
  };

  const drawFrame = (index: number) => {
    const canvas = canvasRef.current;
    if (!canvas || images.length === 0) return;
    
    const ctx = canvas.getContext('2d', { alpha: false }); // alpha: false optimizes performance since background is drawn over
    if (!ctx) return;

    // The index can be fractional due to gsap, so we floor it and clamp it
    let safeIndex = Math.floor(index) - 1;
    if (safeIndex < 0) safeIndex = 0;
    if (safeIndex >= images.length) safeIndex = images.length - 1;

    const img = images[safeIndex];
    if (!img) return;

    const imgRatio = img.width / img.height;
    const canvasRatio = canvas.width / canvas.height;
    
    let drawWidth = canvas.width;
    let drawHeight = canvas.height;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawHeight = canvas.width / imgRatio;
      offsetY = (canvas.height - drawHeight) / 2;
    } else {
      drawWidth = canvas.height * imgRatio;
      offsetX = (canvas.width - drawWidth) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    
    // Dispatch custom event for perfect sync using the exact fractional frame
    window.dispatchEvent(new CustomEvent('frameChange', { detail: index }));
    
    if (onFrameUpdate) {
      onFrameUpdate(safeIndex + 1);
    }
  };

  useEffect(() => {
    setCanvasSize();
    window.addEventListener('resize', setCanvasSize);
    return () => window.removeEventListener('resize', setCanvasSize);
  }, [images]);

  useEffect(() => {
    if (images.length === 0) return;

    const handleScrollProgress = (e: any) => {
      const progress = e.detail;
      const frame = 1 + progress * (totalFrames - 1);
      frameRef.current.current = frame;
      drawFrame(frame);
    };

    window.addEventListener('scrollProgress', handleScrollProgress);
    return () => window.removeEventListener('scrollProgress', handleScrollProgress);
  }, [images, totalFrames]);

  return (
    <div className="fixed top-0 left-0 w-full h-full z-0 bg-black overflow-hidden pointer-events-none">
      <canvas
        ref={canvasRef}
        className="w-full h-full object-cover"
      />
      {/* Dark overlay for better text readability */}
      <div className="absolute inset-0 bg-black/40 mix-blend-multiply" />
    </div>
  );
}
