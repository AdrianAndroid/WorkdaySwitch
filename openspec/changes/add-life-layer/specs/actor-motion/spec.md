## ADDED REQUIREMENTS

### Requirement: 主角逐帧动作

生活层的主角 SHALL 按逐帧像素动画播放，动作由"一天里的分钟"选择、由真实时间推进。

#### Scenario: 帧率

- **WHEN** 播放中
- **THEN** 动作 MUST 以 8fps 推进：`frameIndex = floor(animClock × 8) % frames`
- **AND** `animClock` MUST 用真实秒数累加，MUST NOT 由时间轴 `t` 推导（否则改 `DAY_SECONDS` 会连带改动作速度）

#### Scenario: 暂停与拖动

- **WHEN** 播放暂停或用户拖动透镜
- **THEN** `animClock` MUST 停止累加，动作 MUST 定格在当前帧

#### Scenario: 动作随时段变化

- **WHEN** 分钟数跨入另一个时刻带
- **THEN** 主角姿势 MUST 切换（允许硬切）
- **AND** 办公室时段 MUST 至少包含"敲键盘 / 伸腰 / 摸鱼 / 犯困"四类动作

#### Scenario: 帧数

- **WHEN** 某姿势被启用
- **THEN** 该姿势的帧表 MUST 提供 6–8 帧（当前 2–4 帧为已知未达标项，见 tasks §3）

### Requirement: 生活层渲染缓存

生活层 SHALL 以预渲染 sprite 的形式缓存，避免每帧重画图元。

#### Scenario: 缓存键

- **WHEN** 首次进入某个 (场景, 姿势, 帧)
- **THEN** MUST 生成一张整幅透明底 sprite 并缓存
- **AND** 缓存键 MUST 包含场景 id、姿势 id 与帧号（场景已隐含主题）

#### Scenario: 每帧开销

- **WHEN** 稳定播放
- **THEN** 每帧 MUST 只绘制 1 个 sprite
- **AND** MUST NOT 每帧重新生成任何 sprite

#### Scenario: 失效

- **WHEN** 调用 `invalidate()`（主题或调色改动后）
- **THEN** 街景缓存与生活层 sprite 缓存 MUST 一并清空
