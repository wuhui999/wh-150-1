## 1. 架构设计

```mermaid
architecture-beta
    group 前端应用["纯前端React应用"]
    group 数据层["本地数据存储"]
    
    service 路由["React Router v6" :react] in 前端应用
    service 状态管理["Zustand Store" :state] in 前端应用
    service 核心算法["骨架计算引擎" :calc] in 前端应用
    service UI组件["UI组件库" :ui] in 前端应用
    service SVG渲染["展开图SVG渲染" :svg] in 前端应用
    
    service 浏览器存储["LocalStorage" :storage] in 数据层
    service 导出模块["CSV/JSON导出" :export] in 前端应用
    
    路由 --> UI组件
    UI组件 --> 状态管理
    状态管理 --> 核心算法
    状态管理 --> 浏览器存储
    核心算法 --> SVG渲染
    状态管理 --> 导出模块
```

## 2. 技术选型说明

- **前端框架**：React 18 + TypeScript 5，保证类型安全和组件化开发
- **构建工具**：Vite 5，快速开发和构建
- **样式方案**：Tailwind CSS 3，原子化CSS+自定义设计token
- **路由管理**：React Router DOM v6，多页面SPA路由
- **状态管理**：Zustand，轻量级状态管理，支持持久化
- **图标库**：Lucide React，线性风格图标
- **后端**：无，纯前端应用
- **数据存储**：浏览器LocalStorage，无后端数据库

## 3. 路由定义

| 路由路径 | 页面组件 | 用途 |
|----------|----------|------|
| `/` | TypePage | 类型页 - 笼式/材料/尺寸输入 |
| `/calculate` | CalculatePage | 计算页 - 各条长度与汇总 |
| `/diagram` | DiagramPage | 展开图页 - 2D SVG示意图 |
| `/list` | ListPage | 清单页 - 分组裁条表（可打印） |
| `/export` | ExportPage | 导出页 - CSV/JSON/本地存储 |

## 4. 数据模型定义

### 4.1 核心类型定义

```typescript
// 笼式类型枚举
type LanternType = 'hexagon' | 'octagon' | 'square' | 'circle';

// 材料类型枚举
type MaterialType = 'bamboo' | 'wire';

// 尺寸输入模型
interface Dimensions {
  topDiameter: number;      // 上口直径 (cm)
  bottomDiameter: number;   // 下口直径 (cm)
  height: number;           // 高度 (cm)
  thickness: number;        // 条径/线径 (mm)
}

// 方案配置
interface LanternConfig {
  id: string;
  name: string;
  type: LanternType;
  material: MaterialType;
  dimensions: Dimensions;
  jointAllowance: number;   // 接头余量 (cm/条)
  cutWaste: number;         // 裁切损耗百分比
  createdAt: number;
}

// 单条骨架项
interface SkeletonItem {
  id: string;
  category: 'topRing' | 'bottomRing' | 'vertical' | 'hoop' | 'diagonal';
  name: string;             // 名称：如上圈竹条、竖筋等
  length: number;           // 单条长度 (cm)
  lengthWithAllowance: number; // 含余量长度
  count: number;            // 数量
  subtotal: number;         // 小计长度
}

// 分组裁条项
interface GroupedItem {
  length: number;           // 规格长度 (cm)
  count: number;            // 条数
  totalLength: number;      // 累计长度
  categories: string[];     // 包含的骨架类型
}

// 计算结果
interface CalculationResult {
  items: SkeletonItem[];
  grouped: GroupedItem[];
  summary: {
    totalCount: number;
    totalLength: number;
    totalAllowance: number;
    avgLength: number;
    maxLength: number;
    minLength: number;
  };
  paperSize: {
    panelWidth: number;     // 单块糊纸宽度
    panelHeight: number;    // 单块糊纸高度
    panelCount: number;     // 面数
  };
}

// 对比方案
type CompareMode = 'single' | 'compare';
interface CompareResult {
  mode: CompareMode;
  primary: CalculationResult;
  secondary?: CalculationResult;
}
```

### 4.2 核心算法公式说明

#### 1. 多边形边长计算
```
对于N边形（N=4/6/8），直径D对应的边长：
边长 = D × sin(π/N)

圆形笼按正32边形近似计算
```

#### 2. 上圈/下圈长度
```
圈长 = 边数 × 边长 + 接头余量
竹条接头余量 = 5cm/圈（绑扎）
铁丝接头余量 = 2cm/圈（绞接）
```

#### 3. 竖筋数量与长度
```
竖筋数量 = 顶点数
竖筋长度 = √[高度² + ((下口径-上口径)/2)²]  + 接头余量×2
```

#### 4. 横箍（腰箍）
```
默认设置3道横箍（上部1/4、中部1/2、下部3/4处）
每道横箍直径线性插值：d(h) = 上口 + (下口-上口) × (h/总高)
每道横箍长度 = 按直径计算的圈长
```

#### 5. 斜撑（可选加固）
```
斜撑数量 = 顶点数 × 2（上下两组）
斜撑长度 = √[(相邻边距)² + (相邻横箍间距)²] + 接头余量×2
```

#### 6. 糊纸展开尺寸
```
每面宽度 = (上口边长 + 下口边长) / 2
每面高度 = 竖筋长度（不含余量）
面数 = 边数
```

## 5. 项目目录结构

```
src/
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # 顶部导航+步骤指示器
│   │   └── Layout.tsx          # 整体布局容器
│   ├── form/
│   │   ├── LanternTypeCard.tsx # 笼式选择卡片
│   │   ├── MaterialSelector.tsx# 材料选择器
│   │   ├── NumberInput.tsx     # 数字输入框(带校验)
│   │   └── DimensionForm.tsx   # 尺寸表单组
│   ├── table/
│   │   ├── SkeletonTable.tsx   # 骨架明细表
│   │   ├── GroupedTable.tsx    # 分组裁条表
│   │   └── CompareTable.tsx    # 对比表格
│   ├── diagram/
│   │   ├── TopView.tsx         # 俯视SVG图
│   │   └── SideView.tsx        # 侧视SVG图
│   ├── common/
│   │   ├── StatCard.tsx        # 统计卡片
│   │   ├── StepIndicator.tsx   # 步骤指示器
│   │   └── SaveList.tsx        # 存储方案列表
├── pages/
│   ├── TypePage.tsx            # 类型页
│   ├── CalculatePage.tsx       # 计算页
│   ├── DiagramPage.tsx         # 展开图页
│   ├── ListPage.tsx            # 清单页
│   └── ExportPage.tsx          # 导出页
├── hooks/
│   ├── useCalculator.ts        # 骨架计算hook
│   ├── useLocalStorage.ts      # 本地存储hook
│   └── useValidation.ts        # 校验hook
├── store/
│   └── useLanternStore.ts      # Zustand全局状态
├── utils/
│   ├── calculator.ts           # 核心计算函数
│   ├── export.ts               # CSV/JSON导出函数
│   ├── validation.ts           # 校验规则
│   └── format.ts               # 数值格式化
├── types/
│   └── index.ts                # TypeScript类型定义
├── constants/
│   └── index.ts                # 常量配置
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 状态管理设计

Zustand Store 包含以下状态切片：

```typescript
interface LanternStore {
  // 当前配置
  config: LanternConfig;
  compareConfig?: LanternConfig;
  compareMode: CompareMode;
  
  // 计算结果（由config自动计算派生）
  result: CalculationResult;
  compareResult?: CalculationResult;
  
  // 当前页面步骤
  currentStep: number; // 0-4
  
  // Actions
  setConfig: (cfg: Partial<LanternConfig>) => void;
  setCompareConfig: (cfg: Partial<LanternConfig>) => void;
  toggleCompareMode: () => void;
  setCurrentStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  
  // 本地存储操作
  savedConfigs: LanternConfig[];
  saveConfig: (name: string) => void;
  loadConfig: (id: string) => void;
  deleteConfig: (id: string) => void;
}
```
