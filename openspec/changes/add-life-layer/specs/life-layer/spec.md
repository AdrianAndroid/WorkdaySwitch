## ADDED REQUIREMENTS

### Requirement: 生活层与街景层分离

镜内的内容 SHALL 来自一张独立于街景的"生活层"，而不是街景的去色/上色变体。

#### Scenario: 镜外空景

- **WHEN** 玻璃球位于任意位置
- **THEN** 球外 MUST 只显示街景层，MUST NOT 出现主角或生活层专属道具
- **AND** 同一场景内未被球罩住的同类物件（如相邻工位）MUST 保持空置状态

#### Scenario: 镜内有人

- **WHEN** 球位落在某个时刻块的时间范围内
- **THEN** 镜内 MUST 显示该时刻块的主角与道具
- **AND** 主角 MUST 只出现在镜内，MUST NOT 溢出到球外的街景上

#### Scenario: 同址

- **WHEN** 球心水平移动 `d` 像素
- **THEN** 镜内内容的相对位移 MUST 约为 `d × 1.22`（与透镜放大倍率一致）
- **AND** MUST NOT 出现"内容钉死在球心、不随世界滑动"的现象

### Requirement: 时刻块

生活层 SHALL 按"时刻块"组织，每个块有唯一的时间锚点和横坐标，球位决定显示哪一块。

#### Scenario: 选取

- **WHEN** 当前分钟数为 `m`
- **THEN** MUST 选中 `mins <= m` 的最后一个时刻块
- **AND** 若该块与 `m` 的时间差超过该块跨度的一半，MUST 回退为"只画街景"

#### Scenario: 覆盖五个场景

- **WHEN** 完整播放一轮
- **THEN** 五个场景 MUST 各自至少有一个时刻块
- **AND** 同一场景内的不同时刻块 MUST 在道具或姿态上有可见差异

### Requirement: 生活层的渲染缓存

生活层 SHALL 以预渲染 sprite 的形式缓存，避免每帧重画图元。

#### Scenario: 缓存键

- **WHEN** 首次进入某时刻块
- **THEN** MUST 生成该块的 sprite 并缓存
- **AND** 缓存键 MUST 包含场景 id、时刻块 id 与主题（light/dusk/dark）

#### Scenario: 每帧开销

- **WHEN** 稳定播放
- **THEN** 每帧 MUST 只绘制 1 个时刻块
- **AND** MUST NOT 每帧重新生成任何 sprite
