# 外卖套餐3D堆叠预览系统

浏览器内可旋转的套餐堆叠预览工具，基于 Three.js r160 实时渲染汉堡模型，支持配料增减、高度标注、图层控制。

## 快速开始

```bash
pnpm install
pnpm dev
```

访问 `http://localhost:5173`

## Docker 部署

```bash
docker-compose build
docker-compose up -d
```

访问 `http://localhost:8080`

## 层级命名规范

格式：`layer-{type}[-{index}]`

| 命名 | 含义 | 索引规则 |
|------|------|----------|
| `layer-bottom-bun` | 底层面包 | 单层无需索引 |
| `layer-patty` | 第一层肉饼 | 单层时省略索引 |
| `layer-patty-2` | 第二层肉饼 | 多层时附加索引 |
| `layer-cheese` | 芝士 | 单层无需索引 |
| `layer-cheese-2` | 第二层芝士 | 多层时附加索引 |
| `layer-lettuce` | 生菜 | 单层无需索引 |
| `layer-tomato` | 番茄 | 单层无需索引 |
| `layer-bacon` | 培根 | 单层无需索引 |
| `layer-sauce` | 酱料 | 单层无需索引 |
| `layer-sauce-2` | 第二层酱料 | 多层时附加索引 |
| `layer-top-bun` | 顶层面包 | 单层无需索引 |
| `container-box` | 外卖盒 | 容器类型 |
| `container-plate` | 堂食盘 | 容器类型 |

## 高度计算公式

```
H_total = Σ(h_i × v_i) + H_container

其中：
  H_total   = 汉堡总高度（mm）
  h_i       = 第 i 层的高度（mm）
  v_i       = 第 i 层的可见性（可见=1，隐藏=0）
  H_container = 容器高度（box=20mm, plate=3mm）
```

各层默认高度：

| 层类型 | 高度（mm） | 颜色 |
|--------|-----------|------|
| 底层面包 (bottom-bun) | 12 | #D4A574 |
| 肉饼 (patty) | 8 | #5D3A2E |
| 芝士 (cheese) | 2 | #FFD54F |
| 生菜 (lettuce) | 4 | #4CAF50 |
| 番茄 (tomato) | 3 | #F44336 |
| 培根 (bacon) | 2 | #8B4513 |
| 酱料 (sauce) | 1 | #FFCC80 |
| 顶层面包 (top-bun) | 10 | #D4A574 |
| 外卖盒 (container-box) | 20 | #FAF8F0 |
| 堂食盘 (container-plate) | 3 | #FFFFFF |

## 预设套餐

| 预设 | 品牌 | 默认层结构 | 默认容器 |
|------|------|-----------|----------|
| 肯德基鸡腿堡 | KFC | 底部面包→酱料→肉饼→生菜→番茄→顶部面包 | 外卖盒 |
| 麦当劳 Big Mac | McDonald's | 底部面包→酱料→肉饼→芝士→生菜→酱料→肉饼→芝士→生菜→顶部面包 | 外卖盒 |
| 华莱士全鸡堡 | Wallace | 底部面包→酱料→肉饼→芝士→生菜→番茄→培根→顶部面包 | 堂食盘 |

## 性能指标

- 总多边形数 ≤ 30,000（实际约 4,660）
- 目标帧率 60 FPS @ 1080p
- 几何体分段数 16（径向）
- 首屏加载 ≤ 3s（gzip）

## 技术栈

- React 18 + TypeScript 5 + Vite 6
- Three.js r160 + OrbitControls
- Zustand 5 状态管理
- TailwindCSS 3
- Docker + Nginx 静态托管 + gzip
