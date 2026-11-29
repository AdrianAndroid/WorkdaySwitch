## ADDED Requirements

### Requirement: 胶囊舞台几何

舞台 SHALL 是一个横向药丸容器，其长宽比、圆角与边框厚度按参考视频实测值呈现，不得为了适配屏幕而改变比例。

#### Scenario: 比例与圆角

- **WHEN** 舞台被渲染在任意宽度的视口
- **THEN** 舞台宽高比 MUST 保持 3.0 : 1（容差 ±0.1）
- **AND** 圆角 MUST 等于舞台高度的 1/2（正圆头）
- **AND** 舞台宽度 MUST 取 `min(92vw, 720px)`，高度由比例推出

#### Scenario: 外壳分层

- **WHEN** 观察舞台边缘
- **THEN** 从外到内 MUST 依次为：极淡外投影 → 米白环（厚约 0.026 倍舞台宽）→ 1.5–2 px 暗色内描边 → 内容区
- **AND** 米白环 MUST 有自顶向底由亮到暗的细微渐变（`#F5F5F0` → `#E1E3DC`）
- **AND** 外壳 MUST NOT 表现为发光环

### Requirement: 像素场景渲染

场景 SHALL 由代码在低分辨率离屏画布上绘制后以整数倍最近邻放大呈现，不得引用任何外部图片资源。

#### Scenario: 无外部资源

- **WHEN** 页面在断网状态下加载
- **THEN** 场景 MUST 完整呈现
- **AND** 页面 MUST NOT 发出任何图片、字体或脚本的外部请求

#### Scenario: 像素网格锐利

- **WHEN** 检视场景中的像素块
- **THEN** 放大倍数 MUST 为整数
- **AND** 渲染 MUST 关闭图像平滑（`imageSmoothingEnabled = false`）
- **AND** 同一场景内所有像素块 MUST 为相同边长

#### Scenario: 表面质感

- **WHEN** 检视墙面、天花板、地板等大面积区域
- **THEN** MUST 使用 1 逻辑像素的棋盘格抖动（dither）产生纹理
- **AND** 抖动密度 MUST 支持按区域配置，不得全场统一

#### Scenario: 场景数据化

- **WHEN** 需要新增或修改一个场景
- **THEN** MUST 只改该场景的数据描述（调色板 + 图元指令数组）
- **AND** MUST NOT 需要修改渲染器代码

### Requirement: 内容裁剪

胶囊内容区 SHALL 被药丸路径裁剪，位于边缘的元素允许被裁掉。

#### Scenario: 玻璃球贴边

- **WHEN** 玻璃球移动到胶囊左端或右端
- **THEN** 超出内容区的部分 MUST 被圆头裁掉
- **AND** MUST NOT 被压缩、缩放或移回内侧
- **AND** 时间徽章若被裁切 MUST 一起被裁切

### Requirement: 性能

舞台 SHALL 在移动设备上保持流畅，并具备明确的降级路径。

#### Scenario: 帧率

- **WHEN** 在 iPhone 12 级设备上自动播完一整轮
- **THEN** 帧率 MUST 稳定在 55 fps 以上
- **AND** `devicePixelRatio` MUST 被钳制在 2 以内

#### Scenario: 场景缓存

- **WHEN** 同一场景在循环中第二次出现
- **THEN** 其离屏位图 MUST 复用缓存
- **AND** MUST NOT 重新执行图元指令

#### Scenario: 静止跳过重绘

- **WHEN** 时钟变化小于 0.1 分钟且球位变化小于 0.2 px
- **THEN** 该帧 MUST 跳过重绘
