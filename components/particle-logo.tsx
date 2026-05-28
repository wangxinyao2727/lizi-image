"use client";

import { useEffect, useRef, useState } from "react";
import { smoothNoise } from "@/lib/noise";

interface ParticleLogoProps {
  imagePath?: string;
  width?: number;
  height?: number;
  halftoneSize?: number;
  contrast?: number;
  accentColor?: string;
  mouseRadius?: number;
  repulsionStrength?: number;
  returnSpeed?: number;
  accentProbability?: number;
  sizeVariation?: number;
  className?: string;
}

interface DotData {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  baseSize: number;
  brightness: number;
  isAccent: boolean;
  sizeMultiplier: number;
  twinklePhase: number;
  twinkleSpeed: number;
  vx: number;
  vy: number;
  color: string;
}

interface TrailPoint {
  x: number;
  y: number;
  timestamp: number;
  strength: number;
}

export function ParticleLogo({
  imagePath = "/heibaixiantiao.jpg",
  width = 400,
  height = 300,
  halftoneSize = 6,
  contrast = 1.2,
  accentColor = "#00d4ff",
  mouseRadius = 120,
  repulsionStrength = 0.5,
  returnSpeed = 0.15,
  accentProbability = 0.05,
  sizeVariation = 0.2,
  className = "",
}: ParticleLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dotsRef = useRef<DotData[]>([]);
  const mouseRef = useRef({ x: -1000, y: -1000, prevX: -1000, prevY: -1000 });
  const animationFrameRef = useRef<number>();
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const isFirstMoveRef = useRef(true);
  const lastMoveTimeRef = useRef(0);
  const mouseTrailRef = useRef<TrailPoint[]>([]);

  useEffect(() => {
    setStatus('loading');
    const img = new Image();
    img.crossOrigin = "anonymous";
    
    img.onload = () => {
      initCanvas(img);
      setStatus('loaded');
    };
    
    img.onerror = () => {
      console.error(`Failed to load image: ${imagePath}. Please ensure the image file exists at the specified path.`);
      setStatus('error');
    };
    
    img.src = imagePath;

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [imagePath]);

  const initCanvas = (img: HTMLImageElement) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    const scaleX = width / img.width;
    const scaleY = height / img.height;
    const scale = Math.min(scaleX, scaleY);
    const scaledWidth = img.width * scale;
    const scaledHeight = img.height * scale;
    const offsetX = (width - scaledWidth) / 2;
    const offsetY = (height - scaledHeight) / 2;

    ctx.drawImage(img, offsetX, offsetY, scaledWidth, scaledHeight);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      data[i] = Math.max(0, Math.min(255, ((data[i] / 255 - 0.5) * contrast + 0.5) * 255));
      data[i + 1] = Math.max(0, Math.min(255, ((data[i + 1] / 255 - 0.5) * contrast + 0.5) * 255));
      data[i + 2] = Math.max(0, Math.min(255, ((data[i + 2] / 255 - 0.5) * contrast + 0.5) * 255));
    }

    const dots: DotData[] = [];
    const adjustedHalftoneSize = Math.max(2, halftoneSize);

    for (let y = 0; y < height; y += adjustedHalftoneSize) {
      for (let x = 0; x < width; x += adjustedHalftoneSize) {
        const sampleX = Math.floor(x * dpr);
        const sampleY = Math.floor(y * dpr);
        const i = (sampleY * canvas.width + sampleX) * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const brightness = (r + g + b) / 3;

        const dotSize = (brightness / 255) * adjustedHalftoneSize * 0.9;

        if (dotSize > 0.5) {
          const centerX = x + adjustedHalftoneSize / 2;
          const centerY = y + adjustedHalftoneSize / 2;

          const sizeMult = 1 + (Math.random() - 0.5) * sizeVariation;
          const isAccent = Math.random() < accentProbability && brightness > 150;

          dots.push({
            x: centerX,
            y: centerY,
            baseX: centerX,
            baseY: centerY,
            baseSize: dotSize,
            brightness,
            isAccent,
            sizeMultiplier: sizeMult,
            twinklePhase: Math.random() * Math.PI * 2,
            twinkleSpeed: 0.02 + Math.random() * 0.03,
            vx: 0,
            vy: 0,
            color: `rgb(${r}, ${g}, ${b})`,
          });
        }
      }
    }

    dotsRef.current = dots;

    const animate = () => {
      ctx.fillStyle = "transparent";
      ctx.clearRect(0, 0, width, height);

      const timeSinceLastMove = Date.now() - lastMoveTimeRef.current;

      if (!timeSinceLastMove || timeSinceLastMove > 100) {
        mouseTrailRef.current = [];
      }

      const time = Date.now() * 0.001;

      dots.forEach((dot) => {
        let maxDistanceFactor = 0;
        let totalForceX = 0;
        let totalForceY = 0;

        if (mouseTrailRef.current.length > 0) {
          mouseTrailRef.current.forEach((trailPoint) => {
            const dx = trailPoint.x - dot.x;
            const dy = trailPoint.y - dot.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > mouseRadius * 1.5) return;

            const noiseValue = smoothNoise(dot.baseX, dot.baseY, 0.02, time);
            const irregularRadius = mouseRadius * (0.7 + noiseValue * 0.6);

            if (distance < irregularRadius) {
              const distanceFactor = 1 - distance / irregularRadius;
              const smoothFactor = distanceFactor * distanceFactor * (3 - 2 * distanceFactor);
              maxDistanceFactor = Math.max(maxDistanceFactor, smoothFactor);

              if (distance > 0.1) {
                const force = repulsionStrength * smoothFactor * trailPoint.strength * 0.3;
                totalForceX -= (dx / distance) * force;
                totalForceY -= (dy / distance) * force;
              }
            }
          });
        }

        let isTwinkling = false;
        if (mouseRef.current.x > 0) {
          const dx = mouseRef.current.x - dot.x;
          const dy = mouseRef.current.y - dot.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          const noiseValue = smoothNoise(dot.baseX, dot.baseY, 0.02, time);
          const irregularRadius = mouseRadius * (0.7 + noiseValue * 0.6);

          if (distance < irregularRadius) {
            const distanceFactor = 1 - distance / irregularRadius;
            const smoothFactor = distanceFactor * distanceFactor * (3 - 2 * distanceFactor);
            maxDistanceFactor = Math.max(maxDistanceFactor, smoothFactor);
            isTwinkling = true;
          }
        }

        dot.vx += totalForceX;
        dot.vy += totalForceY;

        const returnForceX = (dot.baseX - dot.x) * returnSpeed * 0.1;
        const returnForceY = (dot.baseY - dot.y) * returnSpeed * 0.1;
        dot.vx += returnForceX;
        dot.vy += returnForceY;

        dot.vx *= 0.85;
        dot.vy *= 0.85;

        dot.x += dot.vx;
        dot.y += dot.vy;

        const currentSize = dot.baseSize * dot.sizeMultiplier;

        let opacity = 1;
        if (maxDistanceFactor > 0) {
          dot.twinklePhase += dot.twinkleSpeed;
          const twinkle = Math.sin(dot.twinklePhase) * 0.5 + 0.5;
          const twinkleAmount = (0.3 + twinkle * 0.7) * maxDistanceFactor;
          opacity = 1 - (1 - twinkleAmount) * maxDistanceFactor;
        }

        ctx.globalAlpha = opacity;
        ctx.fillStyle = dot.isAccent ? accentColor : dot.color;

        ctx.beginPath();
        ctx.arc(dot.x, dot.y, currentSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animate();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const newX = e.clientX - rect.left;
    const newY = e.clientY - rect.top;

    lastMoveTimeRef.current = Date.now();

    if (isFirstMoveRef.current) {
      mouseRef.current.x = newX;
      mouseRef.current.y = newY;
      mouseRef.current.prevX = newX;
      mouseRef.current.prevY = newY;
      isFirstMoveRef.current = false;
      return;
    }

    mouseRef.current.prevX = mouseRef.current.x;
    mouseRef.current.prevY = mouseRef.current.y;
    mouseRef.current.x = newX;
    mouseRef.current.y = newY;

    const velX = newX - mouseRef.current.prevX;
    const velY = newY - mouseRef.current.prevY;
    const speed = Math.sqrt(velX * velX + velY * velY);

    const distance = speed;
    const steps = Math.max(1, Math.ceil(distance / 10));

    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const interpX = mouseRef.current.prevX + velX * t;
      const interpY = mouseRef.current.prevY + velY * t;

      mouseTrailRef.current.push({
        x: interpX,
        y: interpY,
        timestamp: Date.now(),
        strength: Math.min(speed / 10, 1),
      });
    }

    const now = Date.now();
    mouseTrailRef.current = mouseTrailRef.current.filter((point) => now - point.timestamp < 150);
  };

  if (status === 'loading') {
    return (
      <div
        className={`flex items-center justify-center text-gray-400 ${className}`}
        style={{ width, height }}
      >
        加载中...
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div
        className={`flex flex-col items-center justify-center text-red-400 bg-gray-900/50 rounded ${className}`}
        style={{ width, height }}
      >
        <p className="text-sm mb-1">图片加载失败</p>
        <p className="text-xs">请确保 {imagePath} 存在</p>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      onMouseMove={handleMouseMove}
      className={`cursor-crosshair ${className}`}
      style={{ display: "block" }}
    />
  );
}
