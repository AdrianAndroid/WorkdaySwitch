# 任务

## 0. 冻结现场

- [ ] 变更前用 `?t=0.02/0.20/0.40/0.60/0.90` 各截一张底图，作为"分两层之前"的对照
- [ ] 记录当前镜内外饱和度差（现值：镜外 0.098 / 镜内 0.291）

## 1. 拆图层

- [ ] `engine.js`：把每个 `PAINT.*` 拆成 `paintStreet*`（空景：墙、窗、地板、家具）与 `paintLife*`（主角 + 桌上物件）
- [ ] 移除街景里的主角绘制调用（`person` / `personSit` 从 street 挪到 life）
- [ ] 新增 `LIFE` 时刻表，字段：`mins / o / w / pose / props`

## 2. 生活层渲染

- [ ] `drawLife(ctx, block, box)`：按世界逻辑坐标绘制，由外层 `scale(Z)` 放大
- [ ] sprite 缓存：`lifeCache[id + theme]`，首次生成、之后复用
- [ ] `activeLife(minutes)` 选取 + 超时回退逻辑
- [ ] 验证：固定 `?t=`，手动改 `lensX`，镜内内容必须相对世界滑动而不是钉在球心

## 3. 五个场景补齐

- [ ] morning：`wake`（床上）、`brush`（洗手台）两个时刻块
- [ ] metroAM：`standStrap` + 吊环/车窗广告
- [ ] office：`desk`（白天）、`deskLate`（傍晚，台灯亮）两个时刻块
- [ ] metroPM：`standStrap` + 夜景车窗
- [ ] night：`sitSofa`（回家）、`sleep`（床上）两个时刻块

## 4. 验收

- [ ] 镜外逐场确认"没有人"：五个场景各截一张全景
- [ ] 镜内逐场确认"有人有物"：同样五张，对照 `docs/analysis/frames/10-office-street-vs-lens.png`
- [ ] 时刻块空档期不出现"人凭空消失"的突兀感（必要时加 2–3 格交叠）
- [ ] 手机尺寸（390×844 模拟）下帧率不低于 55fps
- [ ] 保留一个运行中的窗口供实机验收

## 5. 文档

- [ ] 回填 `design.md`：实际时刻表、sprite 尺寸、缓存命中情况
- [ ] 同步 `add-capsule-day-switch/specs/glass-lens/spec.md` 里"镜内 = 提饱和的镜外"的旧描述
- [ ] 更新 README 的术语表：新增"街道层 / 生活层 / 时刻块"
