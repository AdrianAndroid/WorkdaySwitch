## ADDED Requirements

### Requirement: 引擎与外壳分离

渲染引擎 SHALL 与页面外壳解耦，以便后续被手机桌宠外壳复用。

#### Scenario: 无 DOM 依赖

- **WHEN** 在无 DOM 的运行时（Node 或 Worker）中加载引擎模块
- **THEN** MUST 能成功导入并完成一次状态推进
- **AND** 引擎源码 MUST NOT 出现 `document`、`window`、`localStorage` 引用

#### Scenario: 单一渲染入口

- **WHEN** 外壳需要一帧画面
- **THEN** MUST 通过 `render(ctx, state)` 获得完整绘制结果
- **AND** 引擎 MUST NOT 自行创建 canvas 或绑定事件

#### Scenario: 状态外置

- **WHEN** 外壳暂停、恢复或换壳
- **THEN** MUST 能通过读取 `state` 完整还原画面
- **AND** `state` MUST 可被 `JSON.stringify` 无损序列化

### Requirement: 交互接口统一

指针交互 SHALL 使用 Pointer Events，桌面与触屏共用一套逻辑。

#### Scenario: 事件面

- **WHEN** 在触屏设备上拖动玻璃球
- **THEN** MUST 使用 `pointerdown / pointermove / pointerup`
- **AND** MUST NOT 出现独立的 `touchstart` 或 `mousedown` 分支

#### Scenario: 滚动不被误伤

- **WHEN** 用户在页面其他区域上下滑动
- **THEN** 页面 MUST 正常滚动
- **AND** `touch-action: none` MUST 只作用于玻璃球命中区域

### Requirement: 生命期可控

外壳 SHALL 能随时暂停与恢复渲染，以满足桌宠常驻场景的省电要求。

#### Scenario: 隐藏即停

- **WHEN** 页面不可见（`document.hidden`）或胶囊移出视口
- **THEN** 渲染循环 MUST 停止或降至 15 fps
- **AND** 恢复可见后 MUST 从暂停处的状态继续，不跳时间

#### Scenario: 降级动效

- **WHEN** 系统启用「减弱动态效果」（`prefers-reduced-motion: reduce`）
- **THEN** MUST 停止自动推进，停在 07:30 静帧
- **AND** 拖动推进时间 MUST 仍然可用
