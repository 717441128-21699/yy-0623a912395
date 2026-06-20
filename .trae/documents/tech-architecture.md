## 1. 架构设计

```mermaid
flowchart TB
    subgraph 前端
        UI["React 单页应用"]
        Store["Zustand 状态管理"]
        Calc["补冷方案计算引擎"]
        Export["导出模块"]
    end

    UI --> Store
    Store --> Calc
    Calc --> Store
    Store --> UI
    Store --> Export
    Export --> Browser["浏览器打印/下载"]
```

纯前端架构，无后端依赖。所有计算逻辑在浏览器端完成，数据存储于 Zustand store 和 localStorage。

## 2. 技术说明

- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init (react-ts 模板)
- 状态管理：Zustand
- 后端：无
- 数据库：无（使用内存状态 + localStorage 持久化历史记录）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面，包含参数录入、方案对比、记录导出三个区域 |

单页应用，无需多路由。

## 4. 核心模块设计

### 4.1 补冷方案计算引擎

纯函数式计算引擎，输入参数后即时返回方案列表：

- **就近补干冰**：根据温差、容积、时长计算所需干冰量，评估开门次数影响
- **转入临时冷库**：根据绕行时间评估时效，计算仓储成本系数
- **换挂冷藏箱**：根据容积匹配冷藏箱规格，评估换挂时间
- **缩短配送站点**：根据剩余时长和站点数，计算可压缩站点数

每种方案输出：
- 温控风险等级（安全/关注/警告/危险）
- 时效影响（延迟分钟数）
- 大致操作步骤（3-5步）
- 适用条件评分

### 4.2 货品类别预设参数

| 货品类别 | 目标温区 | 安全裕度 | 允许偏离 | 特殊要求 |
|---------|---------|---------|---------|---------|
| 疫苗 | 2~8°C | ±1°C | ≤2°C | 不可冷冻 |
| 乳制品 | 2~6°C | ±2°C | ≤4°C | 避免反复升降温 |
| 预制菜 | 0~4°C | ±2°C | ≤5°C | 注意交叉污染 |
| 冻品 | ≤-18°C | ±3°C | ≤-12°C | 不可解冻后复冻 |

## 5. 状态管理

```typescript
interface ColdChainState {
  cargoType: 'vaccine' | 'dairy' | 'premade' | 'frozen'
  currentTemp: number
  targetTempMin: number
  targetTempMax: number
  volume: number
  remainingTime: number
  doorOpenCount: number
  detourTolerance: number
  
  adjustmentDistance: number
  adjustmentWaitTime: number
  
  solutions: Solution[]
  selectedSolution: string | null
  selectedReason: string
  
  history: HistoryRecord[]
}
```

## 6. 导出模块

- 生成结构化决策记录 HTML
- 使用 `window.print()` 触发浏览器打印/保存为 PDF
- 打印样式优化：隐藏交互元素，保留关键信息表格
