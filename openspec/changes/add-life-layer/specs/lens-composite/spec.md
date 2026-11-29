## ADDED REQUIREMENTS

### Requirement: 镜内的合成顺序

镜内画面 SHALL 先铺街景的鲜活版，再叠加生活层 sprite，最后才画环与徽章。

#### Scenario: 合成

- **WHEN** 绘制镜内区域
- **THEN** MUST 依次绘制：鲜活街景 → 生活层 → 环与徽章
- **AND** 生活层 MUST 与街景使用同一套世界坐标变换（同一 `translate/scale`）

#### Scenario: 兜底

- **WHEN** 当前场景没有配置生活层（回归/异常情形）
- **THEN** 镜内 MUST 只显示鲜活街景，MUST NOT 显示占位方块或空洞

#### Scenario: 压在人身上的道具

- **WHEN** 生活层需要"盖住"主角的道具（被子、桌沿）
- **THEN** 该道具 MUST 在 sprite 内、主角之后绘制
- **AND** MUST NOT 依赖街景层来遮挡（街景层永远在 sprite 之下）

### Requirement: 透镜参数保持

本次变更 SHALL NOT 改变透镜的几何与色彩参数。

#### Scenario: 不变的量

- **WHEN** 完成本变更
- **THEN** 球半径 `LENS_R = 0.133`、放大倍率 `Z = 1.22`、球位映射 `x = 0.15 + 0.7 × 分钟/1440` MUST 保持不变
- **AND** 色散环与时间徽章的绘制 MUST 保持不变
