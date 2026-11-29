# 任务

## 0. 冻结现场

- [x] 变更前底图：`?t=0.02/0.20/0.40/0.60/0.90` 五张（`?t` 定点参数可随时复现）
- [x] 记录镜内外饱和度差（镜外 0.098 / 镜内 0.291）

## 1. 拆图层

- [x] `engine.js`：`PAINT.*` 只画街景，全部人物绘制调用移除（morning `personSit`、`paintMetro` 的 `person` + 影子、office `personSit`、night `personSit`）
- [x] 新增 `PAL`：街景绘制时顺手把调色板存下来（`PAL.morning / metroAM / metroPM / office / night`），生活层复用，避免两份配色漂移
- [x] 新增 `LIFE` 时刻带（字段 `from / to / pose / x`，绝对分钟，首尾相接）
- [x] 新增 `ACTOR_FY`（各场景脚底基线）与 `POSE_FRAMES`（每套帧数）

## 2. 生活层渲染

- [x] `drawPose(g, x, fy, P, pose, f)`：世界逻辑坐标像素画，由外层 `scale(Z)` 放大
- [x] `lifeAt(sceneId, minutes)`：区间查找，越界取末块
- [x] `LIFE_PROPS.*`：被子（morning/night 跟人走）、地铁影子、办公室桌沿（压在主角身上）
- [x] sprite 缓存 `lifeCache[sceneId|pose|frame]`，与街景同一套 `makeVariants`（含主题 tone）
- [x] `invalidate()` 同时清 `lifeCache`
- [x] 验证同址：固定 `?t=` 改 `lensX`，镜内内容相对世界滑动，不钉在球心

## 3. 动作系统

- [x] 8fps 帧序号：`floor(animClock·8) % frames`
- [x] `state.animClock` 由 `app.js` 用真实 `dt` 累加；暂停/拖动时定格
- [x] `?clock=` 定点参数，用于逐帧验收
- [x] 姿势：`sitBed / lieBed / strap / walk / sitType / sitStretch / sitPhone / sitSleep`
- [x] 办公室动作状态机（120–660 分钟 8 段：到岗 → 敲键盘 → 伸腰 → 敲键盘 → 摸鱼 → 敲键盘 → 犯困 → 收尾）
- [x] 每套补齐到 6–8 帧（`sitType/sitStretch/sitPhone/sitSleep/strap/walk` 8 帧，`sitBed/lieBed/stand` 6 帧；帧表 `FT`）
- [x] 走路/到岗的小范围位移：时刻带加 `x2`，段内线性走过去；办公室 09:30–10:00 从 32 走到 44（`actorX()`）
- [x] 时刻交界过渡：同场景内动作切换 0.28 秒交叉淡化（`lifeState.prev` + `globalAlpha`），换场景仍是硬切

## 4. 节奏

- [x] `app.js` `DAY_SECONDS` 39 → 90（各段：早晨 2.8s / 早地铁 4.7s / 办公 33.8s / 晚地铁 7.5s / 夜里 41.3s）
- [x] 同步 `add-capsule-day-switch/specs/day-cycle/spec.md` 的 39 秒 → 90 秒

## 5. 五个场景

- [x] morning：`sitBed`（0–45）
- [x] metroAM：`strap`（45–120）
- [x] office：8 段动作状态机（120–660）
- [x] metroPM：`strap`（660–780）
- [x] night：`sitBed` 780–900 / `lieBed` 900–1440
- [ ] 主角 x 落在"球会路过的位置"之外的时间段（office 09:30–09:50、night 04:50 之后）如果用户不接受，需重议"球位 = 时间刻度"（见 design §4.1）

## 6. 验收

- [x] 镜外逐场确认"没有人"：五个场景全景截图
- [x] 镜内逐场确认"有人有物"，姿势可辨（`sitType/sitStretch/sitPhone/sitSleep/sitBed/lieBed/strap`）
- [ ] 手机尺寸（390×844 模拟）下帧率不低于 55fps
- [ ] 真机（iPhone Safari / Android Chrome）实跑 + 断网零外部请求
- [ ] 保留一个运行中的窗口供实机验收

## 7. 文档

- [x] 回填 `design.md`：实际时刻带、sprite key、几何约束表、已知取舍
- [x] 同步 `add-capsule-day-switch` 里"镜内 = 提饱和的镜外"的旧描述
- [x] README 术语表新增：街道层 / 生活层 / 时刻带 / 姿势 / 帧表
