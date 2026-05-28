# 粒子特效 Logo 使用说明

## 快速开始

### 1. 安装依赖

```bash
npm install
# 或
pnpm install
```

### 2. 运行开发服务器

```bash
npm run dev
# 或
pnpm dev
```

## 嵌入到个人主页

### 使用 ParticleLogo 组件

```tsx
import { ParticleLogo } from "@/components/particle-logo";

export default function MyPage() {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <ParticleLogo
        imagePath="/logo.jpg"
        width={400}
        height={300}
        halftoneSize={6}
        contrast={1.2}
        accentColor="#00d4ff"
        mouseRadius={120}
        repulsionStrength={0.5}
        returnSpeed={0.15}
        accentProbability={0.05}
        sizeVariation={0.2}
      />
    </div>
  );
}
```

## 参数说明

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `imagePath` | string | "/logo.jpg" | 图片路径 |
| `width` | number | 400 | 画布宽度（像素） |
| `height` | number | 300 | 画布高度（像素） |
| `halftoneSize` | number | 6 | 粒子大小，值越大粒子越大 |
| `contrast` | number | 1.2 | 图片对比度，影响粒子显示效果 |
| `accentColor` | string | "#00d4ff" | 随机强调粒子的颜色 |
| `mouseRadius` | number | 120 | 鼠标影响半径（像素） |
| `repulsionStrength` | number | 0.5 | 粒子被鼠标推开的力度（已调小） |
| `returnSpeed` | number | 0.15 | 粒子回到原位置的速度 |
| `accentProbability` | number | 0.05 | 粒子变为强调色的概率 |
| `sizeVariation` | number | 0.2 | 粒子大小的随机变化程度 |
| `className` | string | "" | 自定义 CSS 类名 |

## 参数调整建议

### 让粒子散开更轻柔
减小 `repulsionStrength` 值（例如：0.3）

### 让粒子更大更明显
增大 `halftoneSize` 值（例如：8）

### 让更多粒子变色
增大 `accentProbability` 值（例如：0.1）

### 让粒子更快回到原位
增大 `returnSpeed` 值（例如：0.2）

### 让鼠标影响范围更大
增大 `mouseRadius` 值（例如：150）

## 更换图片

1. 将你的图片放入 `public` 文件夹
2. 修改 `imagePath` 参数为你的图片路径
3. 确保图片文件名和路径正确

## 深色主题适配

组件已默认适配深色背景，画布背景为透明，与任何深色主题都能很好融合。
