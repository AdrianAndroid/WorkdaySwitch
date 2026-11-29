# 设计：街道层 + 生活层 + 透镜合成

## 1. 结论先行

参考作品的分层是这样的（取证见 `docs/analysis/lens-layering.md`）：

```
L0  胶囊壳        米白环 + 内描边                             静态
L1  街道层 street  空景：窗、工位、地板、吊灯（模块平铺）       静态
L2  生活层 life    主角 + 桌上杂物 + 局部光，只在镜内出现       静态（按时刻切块）
L3  透镜          clip(圆) → 取 L2（缺省回退 L1）× 1.22        每帧
L4  环与徽章      色散环 + 高光 + HH:MM                        每帧
```

我们现在的实现只有 L1，镜内是 L1 的提饱和版本。这个变更把 L2 补上。

## 2. 为什么必须分两层

不是美学选择，是叙事约束：

| 观察 | 只提高饱和度做不到 | 分两层可以做到 |
|---|---|---|
| 镜外工位全空 | 镜外也会出现人（只是淡） | 人只在 L2，镜外天然空 |
| 镜内有照片条、包、绿植 | 这些物件必须在 L1 里也有 | L2 独立画，镜外不必有 |
| 早上 08:02 床空着、人在洗手台 | 同一张图里人只能在一处 | L2 按时刻切块，一处一个人 |
| 镜内 1.22 倍放大且随球滑动 | 需要从同一坐标取切片 | L2 与 L1 共用世界坐标，切片规则一致 |

## 3. 坐标系与"同址"

L1 与 L2 使用**同一套世界坐标**：`x ∈ [0, LW]`，`LW = 136`（逻辑格），单位是"逻辑像素"。

透镜取值规则（与现状一致）：

```js
// 镜内某点 u（相对球心，屏幕像素）对应世界逻辑坐标
worldX = lensX_logical + u / (k * Z)      // k = 逻辑格 → 屏幕像素倍率
```

`Z = 1.22` 保持不变。L2 的绘制必须在**世界坐标**而不是屏幕坐标里做，否则球一动内容就会跟错。

实测支持：球心右移 d 时镜内内容左移 ≈ d·Z（实测比值 1.05–1.5，误差来自球心检测），与上式自洽。

## 4. 生活层的组织：时刻带

L2 不是一张铺满宽度的长图，而是一串**时刻块**（moment block）：

```js
// engine.js
var LIFE = [
  { id:'wake',     mins:  0, w: 26, o:  8, pose:'inBed',   props:['alarm','pillow'] },
  { id:'brush',    mins: 28, w: 24, o: 22, pose:'standBrush', props:['mirror','cup'] },
  { id:'leave',    mins: 44, w: 18, o: 40, pose:'standBag', props:['door','bag'] },
  { id:'metroAM',  mins: 62, w: 22, o: 46, pose:'standStrap', props:['rail','ad'] },
  { id:'desk',     mins:150, w: 34, o: 60, pose:'sitDesk',  props:['monitor','photos','plant','cup'] },
  { id:'deskLate', mins:520, w: 34, o: 74, pose:'sitDesk',  props:['monitor','photos','bag','lamp'] },
  { id:'metroPM',  mins:700, w: 22, o: 82, pose:'standStrap', props:['rail','ad','window'] },
  { id:'home',     mins:820, w: 26, o: 88, pose:'sitSofa',  props:['tv','plant'] },
  { id:'sleep',    mins:1020,w: 30, o: 96, pose:'inBed',    props:['lamp','clock'] }
];
```

字段含义：

- `mins`：这个时刻块对应的分钟数（距 07:30），也决定它的横坐标 `x = LENS_X0 + LENS_SPAN * mins/1440`。
- `o` / `w`：块在原点的偏移与宽度（逻辑格），用于把块画在"球会路过的地方"。
- `pose`：主角姿态 id，对应一张预渲染 sprite。
- `props`：这一块里的道具清单。

**选取规则**：`activeLife(minutes)` 取 `mins <= minutes` 的最后一个块；若该块与当前分钟差超过 `跨度/2`，回退到 L1（不画 L2）。这条回退保证"时刻之间没有空洞"，也不会出现人突然消失。

第三条约束很重要：时刻块之间必然有空档（比如 09:30 到 12:00 之间没有单独的时刻），空档期镜内只有街景——原作其实也是这么做的，只是它的时刻排得密。

## 5. 渲染管线

每帧（`createRenderer().draw`）：

```js
// 1. 镜外：灰版街景
ctx.drawImage(grayStreet, 0, 0, box.w, box.h);

// 2. 镜内：圆裁剪 + 绕球心放大 Z
ctx.save();
ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
ctx.translate(cx, cy); ctx.scale(Z, Z); ctx.translate(-cx, -cy);
ctx.drawImage(vividStreet, 0, 0, box.w, box.h);   // 先铺底
drawLife(ctx, active, box);                        // 再叠生活层
ctx.restore();

// 3. 环 + 徽章
```

两个细节：

- **先铺 vividStreet 再叠 life**：时刻块只画主角与局部道具，墙面地板仍来自街景，避免"镜内像贴纸"。
- **life 的坐标必须跟 `vividStreet` 同一变换**：`drawLife` 内部用世界逻辑坐标画，由外层 `scale(Z)` 负责放大。

## 6. 缓存策略

- `grayStreet` / `vividStreet`：现状已有的两张全幅离屏图，不变。
- **生活层 sprite**：每个时刻块预渲染成一张透明底小图（宽 `w*k`，高约 `22*k`），按 `id + 主题色` 缓存。首次进入该时刻块时生成，之后复用。
- 每帧只画 1 个块（球只在一个位置），成本约为"一张 30×22 逻辑格的 drawImage"。

## 7. 与现有规格的冲突点

| 位置 | 现在写的 | 改成 |
|---|---|---|
| `glass-lens/spec.md`「镜内上色」 | 镜内 = 镜外提饱和 `K=1.40` | 镜内 = 生活层（缺省回退街景），颜色由生活层自己给 |
| `add-capsule-day-switch/design.md` §9 调色表 | 镜内 K=1.40 提饱和 | 保留 K 作为"街景在镜内的轻微提饱和"，但主视觉差异来自生活层 |
| `capsule-stage` 场景清单 | 每场景一张图 | 每场景 = 街景一张 + 生活层若干时刻块 |

## 8. 风险

1. **生活层画在错误坐标系会"跟球跑"**：这是最容易犯的错。验收方法——固定 `?t=`，改 `lensX` 时内容必须相对世界滑动，而不是钉在球心。
2. **时刻块之间出现空洞**：空档期镜内只有空街景，看起来"人消失了"。缓解：把时刻排密，或让相邻块有 2–3 格的交叠。
3. **镜外变空之后画面变单调**：镜外去掉人后，五个场景的镜外只剩家具。需要靠构图（窗光、投影、道具剪影）撑住画面，参考帧里镜外也是有层次的（吊灯、踢脚线、墙上的画）。
4. **性能**：sprite 缓存的 key 必须包含主题色，否则夜景会用到白天的 sprite。
