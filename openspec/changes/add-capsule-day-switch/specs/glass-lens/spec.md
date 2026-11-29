## ADDED Requirements

### Requirement: 镜外褪色、镜内鲜活

玻璃球 SHALL 作为画面中唯一的"上色窗口"，球外必须是低饱和的日常色，球内必须是高饱和、带光的鲜活色。

#### Scenario: 一眼可辨的对比

- **WHEN** 静态观察任何一帧
- **THEN** 球外区域的平均饱和度 MUST 落在 0.08–0.14
- **AND** 球内区域的平均饱和度 MUST 为球外的 2.5 倍以上
- **AND** 对比 MUST 在 1 米外看清，不需要文字说明

#### Scenario: 上色不靠提亮

- **WHEN** 调整球内效果
- **THEN** 上色 MUST 主要由饱和度、对比度与体积光构成
- **AND** 球内整体亮度 MUST NOT 明显高于球外（夜间场景除外）

### Requirement: 色散环

玻璃球边界 SHALL 呈现多色色散环，作为玻璃质感的唯一来源。

#### Scenario: 环的构成

- **WHEN** 检视玻璃球边界
- **THEN** MUST 存在至少 3 条不同色相、不同半径的弧线叠加
- **AND** 色相 MUST 沿圆周角度旋转（青 / 品红 / 黄 / 绿）
- **AND** 环宽 MUST 在 2–8 px（按舞台宽等比）之间，外扩辉光 6–10 px

#### Scenario: 亮度的角度调制

- **WHEN** 观察整圈
- **THEN** 右上方向的亮度 MUST 明显高于左下方向
- **AND** 左下 MUST 仍有可辨识的淡色，不得完全消失

#### Scenario: 不被裁剪

- **WHEN** 色散环绘制时
- **THEN** MUST NOT 被球体裁剪
- **AND** MUST 允许向外溢出到褪色区，形成叠加发光

### Requirement: 玻璃物理感

球体 SHALL 具备可辨识的玻璃质感细节。

#### Scenario: 必备细节

- **WHEN** 放大观察玻璃球
- **THEN** 球内缘 MUST 有 1–2 px 白色高光描边
- **AND** MUST 有一道弧形反光（左上方向）
- **AND** 球内边缘 MUST 有轻微向内变暗的内阴影
- **AND** 球内画面 MUST 比球外略微放大（默认 1.10 倍，可调）

### Requirement: 时间徽章

玻璃球 SHALL 携带一个显示当前画面时间的徽章。

#### Scenario: 位置与样式

- **WHEN** 玻璃球位于任意位置
- **THEN** 徽章 MUST 贴球底内侧并随之移动
- **AND** 徽章 MUST 为深色药丸 + 等宽白字，格式固定 `HH:MM`
- **AND** 徽章宽度 MUST 约为舞台宽的 0.108 倍

#### Scenario: 刷新不抖动

- **WHEN** 徽章数字随时间变化
- **THEN** 文本 MUST 固定为 5 个字符位并居中
- **AND** 徽章宽度 MUST NOT 随数字变化

### Requirement: 球位是时间刻度

玻璃球的位置 SHALL 由时钟线性映射，是整个胶囊的"时间指针"：横轴从左端 00:00 走到右端 24:00，一天恰好一遍。

#### Scenario: 单趟横扫

- **WHEN** 自动播放推进
- **THEN** 球心 MUST 随分钟数单调向右移动，一圈只走一遍
- **AND** MUST NOT 在场景之间跳位、回弹，或在一轮内出现第二趟横扫

#### Scenario: 场景切换

- **WHEN** 场景发生硬切
- **THEN** 球位 MUST 保持连续（只是继续向右走），只有画面切换
- **AND** 各场景的主角 MUST 被摆在该时段球会路过的横坐标上，让球"罩住"主角

#### Scenario: 一天结束

- **WHEN** 时钟走到次日 07:30
- **THEN** 球 MUST 直接出现在左端起点（硬切回位），MUST NOT 倒着滑回去

### Requirement: 拖动推进时间

用户 SHALL 可以通过拖动玻璃球推进时间。

#### Scenario: 拖动

- **WHEN** 用户在玻璃球上按下并水平拖动
- **THEN** 时钟 MUST 随水平位移线性变化
- **AND** 自动推进 MUST 在拖动期间暂停
- **AND** 在胶囊的其他区域按下 MUST NOT 触发拖动

#### Scenario: 松手

- **WHEN** 用户松手
- **THEN** 自动推进 MUST 恢复
- **AND** MUST NOT 做吸附或回弹
- **AND** 拖动的位移与时间 MUST 按同一条横轴刻度换算（拖多远，球就走多远）

#### Scenario: 边界

- **WHEN** 拖动到胶囊两端
- **THEN** 进度 MUST 钳制在 0 与 1
- **AND** 玻璃球 MUST 保持贴边并被圆头裁切
