# WorkdaySwitch

把"打工人的一天"压缩进一个胶囊：横向药丸容器里是一条像素街景，一颗玻璃球在里面横移 —— **球外是褪色的日常，球内是鲜活的色彩**。最终形态是手机网页桌宠。

## 怎么跑

```bash
cd WorkdaySwitch
python3 -m http.server 8765
# 打开 http://localhost:8765/index.html
```

零构建、零依赖，直接双击 `index.html` 也能跑（file:// 下可用）。

## 现在有什么

- `index.html` / `styles.css` / `app.js` / `engine.js` —— 可运行的单页演示
- `docs/analysis/video-frame-analysis.md` —— 参考视频的逐帧分析：几何、调色、节奏、五个场景、取证帧（原片是第三方作品录屏，未进仓库，见下）
- `docs/analysis/frames/` —— 9 张关键帧取证图
- `openspec/changes/add-capsule-day-switch/` —— 需求与设计（`design.md` 第 9 节是实现回填的实测参数）
- `tools/art.html` —— 五场景 6 倍总览，改美术后刷这页看效果

## 能做与不能做

| 能 | 不能（本变更范围外） |
|---|---|
| 39 秒匀速过完一轮「07:30 → 次日 07:30」，五段硬切，球速恒定 | 声景/音效（用户明确取消，界面已无声音按钮） |
| 拖动玻璃球推进时间（球是时间指针，拖多远时间就走多远，整条轨道 = 24 小时） | 手机桌宠外壳（悬浮常驻、停靠）→ 另开 `add-pet-shell` |
| 点节点条跳段、暂停/继续循环 | 多设备/多分辨率主题 |
| `?t=0.42` 定点验收、`?debug=1` 控制台调参 | 真机上的手感校准（待 iPhone/Android 实测） |

## 参考素材

逐帧分析的依据是一段录屏（`074b372f44acd0a7955f2772b121e57d.mp4`，592×1280，80.6 s），内容是另一位作者的网页作品演示。因为涉及他人作品，**原始视频不进仓库**（`.gitignore` 里已忽略 `*.mp4`），仓库只保留我们自己的取证帧与结论。要复现抽帧，把原片放回项目根，按 `docs/analysis/video-frame-analysis.md` 第 1 节的 ffmpeg 命令重跑即可。

## 约束

零构建、零第三方库、零外部图片与音频。像素场景由代码在 136×40 离屏 canvas 上光栅化后整数倍最近邻放大；`engine.js` 不出现 `document / window / localStorage`，便于以后直接搬进桌宠壳。
