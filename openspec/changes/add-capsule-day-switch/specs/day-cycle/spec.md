## ADDED REQUIREMENTS

### Requirement: 24 小时压缩循环

一天 SHALL 被压缩成一段固定时长的循环，且时间推进速度**恒定**（与 24 小时严格成正比）。

#### Scenario: 循环时长与起点

- **WHEN** 页面加载完成
- **THEN** 画面 MUST 从 07:30 的公寓晨光开始
- **AND** 一整轮 MUST 用时 90 秒（容差 ±5 秒，`app.js` 的 `DAY_SECONDS`）后回到起点
- **AND** 一轮时长 MUST 只由一个常量控制，MUST NOT 在时间映射里加曲线（历史教训见 design §3.5）

#### Scenario: 匀速推进

- **WHEN** 播放推进
- **THEN** 相邻等长的时间片 MUST 推进相同的分钟数（`minutes = t × 1440`）
- **AND** 玻璃球在横轴上的移动速度 MUST 恒定，不得在某个时段变慢或变快
- **AND** 映射 MUST NOT 引入关键帧曲线；接真实时钟时只替换 `t` 的来源，映射本身不变

### Requirement: 五段场景与硬切

一天 SHALL 由五个场景构成，场景之间为单帧硬切。

#### Scenario: 场景清单

- **WHEN** 完整播放一轮
- **THEN** MUST 依次出现：公寓晨光、早高峰地铁、办公室日光、晚高峰地铁、跨夜梦境
- **AND** 每个场景 MUST 有独立的空间构图，不得复用同一张图换色

#### Scenario: 切换方式

- **WHEN** 场景发生切换
- **THEN** MUST 在一帧内完成替换
- **AND** MUST NOT 使用淡入淡出、溶解或位移过渡
- **AND** 玻璃球的位置与色散环 MUST 保持连续

### Requirement: 时段主题

页面 SHALL 随时段切换明暗主题，且与场景硬切同步。

#### Scenario: 主题跟随

- **WHEN** 场景切到公寓晨光或办公室日光
- **THEN** 页面 MUST 使用亮色主题（暖米白底、深色字）
- **AND** 当场景切到晚高峰地铁或跨夜梦境
- **THEN** 页面 MUST 使用暗色主题（深灰底、浅色字）

#### Scenario: 同步性

- **WHEN** 主题切换
- **THEN** 主题变化 MUST 与场景切换发生在同一帧
- **AND** MUST NOT 使用独立的颜色过渡动画

### Requirement: 信息面板

页面 SHALL 展示与当前画面同步的四项信息。

#### Scenario: 字段

- **WHEN** 用户查看胶囊下方
- **THEN** MUST 展示四组字段：时间 TIME、场景 SCENE、镜中透视 LENS、时段 SPAN（如 07:30 - 08:15）
- **AND** 时间 MUST 与玻璃球内时间徽章完全一致（同一数据源）
- **AND** 场景 MUST 等于当前场景的中文名

#### Scenario: LENS 分拍

- **WHEN** 一个场景内存在多条 LENS 文案
- **THEN** MUST 按该场景内的时间节点切换
- **AND** 切换 MUST 无动画（直接替换文本）

### Requirement: 节点条

页面 SHALL 提供五个节点胶囊，标识五个场景段。

#### Scenario: 展示与选中

- **WHEN** 当前处于某个场景
- **THEN** 对应节点 MUST 反相高亮（实心底 + 反色字）
- **AND** 其余节点 MUST 为描边样式

#### Scenario: 点击跳转

- **WHEN** 用户点击某个节点
- **THEN** 时间 MUST 跳到该场景的起始时间
- **AND** 玻璃球 MUST 落在该起始时间对应的横坐标上

### Requirement: 播放控制

页面 SHALL 只提供一枚循环控制按钮，MUST NOT 出现声音相关控件（本变更明确不做音频）。

#### Scenario: 按钮状态

- **WHEN** 播放推进中
- **THEN** 按钮文案 MUST 为「暂停循环」且状态点为暖色
- **AND** 当循环暂停
- **THEN** 按钮文案 MUST 变为「继续循环」，画面停在静帧

#### Scenario: 信息栏与实际能力一致

- **WHEN** 页面显示信息栏
- **THEN** 四格 MUST 为「时间 / 场景 / 镜中透视 / 时段」
- **AND** MUST NOT 出现声景、音量等未交付能力的文案

#### Scenario: 暂停时的稳定性

- **WHEN** 循环暂停
- **THEN** 玻璃球 MUST 停止移动
- **AND** 画面 MUST NOT 继续闪烁或重绘
