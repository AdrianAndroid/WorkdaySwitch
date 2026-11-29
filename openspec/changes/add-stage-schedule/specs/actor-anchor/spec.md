# 主角站位

## ADDED Requirements

### Requirement: 站位由阶段推导

每个阶段的站位 MUST 由该阶段中点时刻的球心位置推导：`ax = clamp(round(lensWorldX((from+to)/2)), 房间.axMin, 房间.axMax)`，不得手填。

#### Scenario: 改时间后主角回中

- **WHEN** 上午工作从 09:00–12:00 改成 10:00–12:00
- **THEN** 该段站位 MUST 重算到 11:00 那一刻的球心位置
- **AND** 11:00 时主角 MUST 在镜心附近（偏差 < 1 逻辑格）

### Requirement: 跟随模式

标记 `follow` 的房间 MUST 让站位跟着球心走：`x = clamp(round(lensWorldX(当前分钟) - 1), 区间)`。

#### Scenario: 办公室

- **WHEN** 当前阶段属于办公室且时间从 09:00 走到 18:00
- **THEN** 主角 MUST 始终位于镜内（距球心 < 9 逻辑格）

### Requirement: 房间站位区间

不能跟随的房间 MUST 用 `axMin/axMax` 限制站位，保证陈设对得上（人坐在床/椅子上）。

#### Scenario: 夜卧

- **WHEN** 当前阶段是回家休息
- **THEN** 站位 MUST 落在 80–85（床面 78–116 之内）
