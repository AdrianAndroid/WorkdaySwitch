## ADDED REQUIREMENTS

### Requirement: 生活层与街景层分离

镜内的内容 SHALL 来自一张独立于街景的"生活层"，而不是街景的去色/上色变体。

#### Scenario: 镜外空景

- **WHEN** 玻璃球位于任意位置
- **THEN** 球外 MUST 只显示街景层，MUST NOT 出现主角或生活层专属道具
- **AND** 同一场景内未被球罩住的同类物件（如相邻工位）MUST 保持空置状态

#### Scenario: 镜内有人

- **WHEN** 球位落在某个时刻带的时间范围内
- **THEN** 镜内 MUST 显示该时刻带的主角与随身道具
- **AND** 主角 MUST 只出现在镜内，MUST NOT 溢出到球外的街景上

#### Scenario: 同址

- **WHEN** 球心水平移动 `d` 像素
- **THEN** 镜内内容的相对位移 MUST 约为 `d × 1.22`（与透镜放大倍率一致）
- **AND** MUST NOT 出现"内容钉死在球心、不随世界滑动"的现象

### Requirement: 时刻带全时间覆盖

生活层 SHALL 按"时刻带"组织；每个场景的时刻带 MUST 首尾相接、覆盖该场景的整段时段。

#### Scenario: 选取

- **WHEN** 当前分钟数为 `m`，场景 id 为 `sid`
- **THEN** MUST 选中 `from <= m < to` 的那个时刻带（找不到时取该场景最后一个）
- **AND** 任一分钟 MUST NOT 出现"没有时刻带"的空档

#### Scenario: 按分钟而不是按进度

- **WHEN** 场景段长度被调整
- **THEN** 时刻带的时间锚点 MUST 仍是"一天里的绝对分钟"
- **AND** MUST NOT 写成"场景内偏移"

#### Scenario: 覆盖五个场景

- **WHEN** 完整播放一轮
- **THEN** 五个场景 MUST 各自至少有 1 个时刻带
- **AND** 同一场景内不同时刻带 MUST 在姿势上有可见差异
