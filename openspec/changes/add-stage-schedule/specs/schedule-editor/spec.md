# 阶段时间编辑

## ADDED Requirements

### Requirement: 页面内可改阶段时间

演示页 MUST 提供内置入口，一屏列出当天全部阶段，可改每段的开始时间。

#### Scenario: 修改开始时间

- **WHEN** 用户把「上午工作」的开始改成 08:30
- **THEN** 阶段表 MUST 立即重建
- **AND** 「通勤」（上一段）的结束 MUST 变成 08:30
- **AND** 画面与节点条 MUST 同步刷新

### Requirement: 非法输入当场拒绝

非法时间 MUST 被拒绝并给出原因，画面与已保存作息 MUST 保持不变。

#### Scenario: 顺序反了

- **WHEN** 用户把「中午休息」改到 08:00（早于「上午工作」）
- **THEN** 面板 MUST 显示错误原因
- **AND** 输入框 MUST 回滚到表里的真值
- **AND** 循环播放 MUST 不受影响

### Requirement: 持久化按 id

保存的作息 MUST 只包含 `{id, start}`，并用 id 关联代码里的阶段定义。

#### Scenario: 刷新页面

- **WHEN** 用户改完时间后刷新
- **THEN** 之前的时间 MUST 仍然生效
- **AND** 阶段名称、房间、动作带 MUST 仍来自代码（可随版本升级）

#### Scenario: 恢复默认

- **WHEN** 用户点「恢复默认」
- **THEN** 保存的作息 MUST 被清除
- **AND** 七段 MUST 回到 06:00 / 07:30 / 09:00 / 12:00 / 13:30 / 18:00 / 19:30
