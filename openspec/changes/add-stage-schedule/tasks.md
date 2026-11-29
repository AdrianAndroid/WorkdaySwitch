# 任务

## 1. 阶段表（engine）

- [x] `SCENES` 退化为房间：`{id, name, theme, axMin, axMax, follow?}`，删掉 `from/to/tab/lens`
- [x] `DEFAULT_SCHEDULE` 七段（起床 06:00 / 通勤 07:30 / 上午工作 09:00 / 中午休息 12:00 / 下午工作 13:30 / 通勤 18:00 / 回家休息 19:30）
- [x] `buildSchedule()`：0 点 = 首段开始；只存开始时间；`to` = 下一段开始；末段绕回 1440
- [x] 校验：≥2 段、严格递增、每段 ≥10 分钟，违反即 `throw`
- [x] 动作带 `f`（相对位置）→ 绝对分钟展开
- [x] `stageAt / stageSpan / clockText`（0 点随阶段表移动）
- [x] `setSchedule / getSchedule / scheduleConfig`（导出可持久化的 `[{id,start}]`）
- [x] `bandAt` 取代 `lifeAt`；`actorX` 支持 `follow`

## 2. 站位推导

- [x] `lensWorldX(min)` 与球轨道共用一条公式
- [x] 每段 `ax = clamp(round(lensWorldX(段中点)), axMin, axMax)`
- [x] 办公室 `follow: true`（人跟着球心走），公寓/夜卧/地铁固定站位
- [x] 椅子从街景移到 `LIFE_BACK.office`（画在人背后），办公室任意站位都有椅子
- [x] 房间站位区间：morning 19–26 / metro 22–110 / office 18–112 / night 80–85

## 3. 中午休息

- [x] 新姿势 `sitLunch`（8 帧）：左手扶饭盒、右手抬筷子两档、咀嚼点头
- [x] `FT.lunch = {arm, chew}` 查表
- [x] `POSE_FRAMES.sitLunch = 8`

## 4. 时间面板（app / shell）

- [x] 「阶段时间」胶囊按钮（内置快捷入口）
- [x] 七行：名称 + `<input type="time">` + `→ 结束钟点`
- [x] `change` 提交，非法输入红字说明并回滚
- [x] `localStorage['wds.schedule.v1']`，只存 `{id, start}`
- [x] 「恢复默认」清 key 重建
- [x] 节点条由阶段生成（名称 + 开始钟点），点击跳阶段正中间
- [x] 调试：`?sched=`、`?panel=1`

## 5. 兼容与回归

- [x] 场景切换硬切、同房间姿势变化 0.28 秒淡化（改为只看姿势，不看站位）
- [x] `?t=` 定点、`?clock=` 定格、拖动球推进时间全部仍可用
- [x] `sceneSpan` 保留为 `stageSpan` 的别名，外部调用不炸
- [x] 版本号 `0.7.0`

## 6. 验证

- [x] node 冒烟：九处定点 `t` 全部 `draw` 不抛错，姿势/阶段/钟点正确
- [x] node 断言：改 `workAM` 到 08:00 后，表自动重排且站位重算
- [x] headless 截图：09:04 / 11:02 / 13:32 / 18:00 / 23:38 主角均在镜内
- [x] headless 截图：`?panel=1` 面板七行、结束时间实时跟随

## 7. 未完成 / 推后

- [ ] 真机 iPhone Safari / Android Chrome 实跑与断网零外部请求（沿用 `add-life-layer` §6）
- [ ] 长阶段（回家休息）两端出镜：需要"床跟着走"或拆段，涉及既定方案，待定
- [ ] 阶段增删（自定义作息模板）：等桌宠形态
