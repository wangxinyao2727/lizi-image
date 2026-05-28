"use client";

import { useState, useEffect, useRef } from "react";
import { ImageCanvas } from "@/components/image-canvas";
import { EffectControls } from "@/components/effect-controls";

export default function Home() {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [halftoneSize, setHalftoneSize] = useState(6);
  const [contrast, setContrast] = useState(1.2);
  const [accentColor, setAccentColor] = useState("#00d4ff");
  const [mouseRadius, setMouseRadius] = useState(120);
  const [repulsionStrength, setRepulsionStrength] = useState(0.5); // 调小散开力度
  const [returnSpeed, setReturnSpeed] = useState(0.15);
  const [accentProbability, setAccentProbability] = useState(0.05);
  const [sizeVariation, setSizeVariation] = useState(0.2);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      setIsLoading(false);
    };
    img.src = "/heibaixiantiao.jpg";
  }, []);

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">粒子特效 Logo</h1>
          <p className="text-gray-400">鼠标悬停查看交互效果</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {isLoading ? (
              <div className="flex items-center justify-center min-h-[400px] bg-gray-900 rounded-lg">
                <p className="text-gray-400">加载中...</p>
              </div>
            ) : image ? (
              <ImageCanvas
                image={image}
                halftoneSize={halftoneSize}
                contrast={contrast}
                accentColor={accentColor}
                mouseRadius={mouseRadius}
                repulsionStrength={repulsionStrength}
                returnSpeed={returnSpeed}
                accentProbability={accentProbability}
                sizeVariation={sizeVariation}
              />
            ) : null}
          </div>

          <div className="lg:col-span-1">
            <EffectControls
              halftoneSize={halftoneSize}
              contrast={contrast}
              accentColor={accentColor}
              mouseRadius={mouseRadius}
              repulsionStrength={repulsionStrength}
              returnSpeed={returnSpeed}
              accentProbability={accentProbability}
              sizeVariation={sizeVariation}
              onHalftoneSizeChange={setHalftoneSize}
              onContrastChange={setContrast}
              onAccentColorChange={setAccentColor}
              onMouseRadiusChange={setMouseRadius}
              onRepulsionStrengthChange={setRepulsionStrength}
              onReturnSpeedChange={setReturnSpeed}
              onAccentProbabilityChange={setAccentProbability}
              onSizeVariationChange={setSizeVariation}
            />
          </div>
        </div>

        {/* 参数说明 */}
        <div className="mt-12 bg-gray-900 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">参数调整说明</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-300">
            <div>
              <h3 className="font-medium text-white mb-1">Halftone Dot Size（点大小）</h3>
              <p>控制粒子的大小，值越大粒子越大</p>
            </div>
            <div>
              <h3 className="font-medium text-white mb-1">Contrast（对比度）</h3>
              <p>调整图片对比度，影响粒子显示效果</p>
            </div>
            <div>
              <h3 className="font-medium text-white mb-1">Size Variation（尺寸变化）</h3>
              <p>粒子大小的随机变化程度，让效果更自然</p>
            </div>
            <div>
              <h3 className="font-medium text-white mb-1">Mouse Impact Radius（鼠标影响半径）</h3>
              <p>鼠标周围受影响的范围大小</p>
            </div>
            <div>
              <h3 className="font-medium text-white mb-1">Repulsion Strength（排斥力度）</h3>
              <p>粒子被鼠标推开的力度，当前已调小</p>
            </div>
            <div>
              <h3 className="font-medium text-white mb-1">Return Speed（回归速度）</h3>
              <p>粒子回到原位置的速度</p>
            </div>
            <div>
              <h3 className="font-medium text-white mb-1">Accent Color（强调色）</h3>
              <p>随机出现的强调粒子的颜色</p>
            </div>
            <div>
              <h3 className="font-medium text-white mb-1">Accent Probability（强调概率）</h3>
              <p>粒子变为强调色的概率</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
