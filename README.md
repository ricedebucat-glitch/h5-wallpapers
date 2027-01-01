# H5 动态壁纸 / H5 Dynamic Wallpapers

[中文](#中文) · [English](#english)

---

## 中文

用纯 HTML/Canvas 做的动态壁纸合集。**单个 `.html` 文件即成品**，所有素材（字体、图形、动画逻辑）都内联在里面，不联外网、不依赖任何库，拷到哪台机器都能直接跑。

Wallpaper Engine 可以直接把这类 HTML 当「网页壁纸」载入，不需要额外装运行时。

### 使用方法

### Wallpaper Engine（推荐）

1. 打开 Wallpaper Engine →「创建壁纸」或左下角「打开壁纸编辑器」
2. 选择「**网页**」类型
3. 文件选本仓库里的 `argon-gemini/index.html`
4. 保存后即可在本地壁纸库里选用

> 或者：Wallpaper Engine 主界面 →「壁纸」→ 右键空白处 →「导入」→ 选 `index.html`（版本不同菜单位置略有差异）。

### 浏览器直接看

双击 `index.html`，按 `F11` 全屏即可预览；也可以挂在第二块屏上当屏保。

### 注意事项

- 全屏刷新率越高越吃 GPU，笔记本建议接电使用
- 首次打开会预载所有内联素材，文件本身 6–7 MB 属正常
- 建议用 Chromium 内核（Chrome / Edge / Wallpaper Engine 自带的 CEF）

### 目录

| 目录 | 作品 | 规格 | 体积 |
|---|---|---|---|
| `argon-gemini/` | PROJECT ARGON // GEMINI — 构成主义无限循环 | 2560×1440 / 60 fps / 无限循环 | 6.8 MB |
| `gemini-neon/` | GEMINI NEON · 200 BPM 构成主义动态壁纸（真空管蓝图 + 霓虹流光） | 1920×1080 / 60 fps / 19.2 s 无缝循环 | 6.5 MB |
| `pisces-deepseek/` | 双鱼座 · DeepSeek V4 动态壁纸 | 单文件 / 纯代码 Canvas | 4.1 MB |
| `carbon-c06/` | PROJECT CARBON · C06 同素异形体双态 | 单文件 / 纯代码 Canvas | 6.9 MB |
| `hydrogen-h01/` | PROJECT HYDROGEN H01 · 同位素双态 | 单文件 / 纯代码 Canvas | 3.8 MB |
| `agy-gemini/` | PROJECT AGY // GEMINI · 反重力工程师（轨道镜面露台 4K） | 3840×2160 / 60 fps / 悬浮视差 3D | 46 MB |
| `wentian-qwen/` | PROJECT QWEN · 问天 — 霁蓝星夜 · 璇瑶玉璧（含二十四节气时钟） | 3840×2160 / 48 fps / 无缝循环 | 41 MB |
| `huixing-qwen/` | PROJECT QWEN · 绘星 — 霁蓝星夜 · 折星长卷（与《问天》左右镜像双联） | 3840×2160 / 48 fps / 无缝循环 | 22 MB |
| `opus-claude/` | OPUS · Scriptorium（落笔之前） | 自适应 / Canvas 逐帧 / 带 BGM | 9.9 MB |
| `summit-qwen/` | PROJECT QWEN · 山顶星野（QWEN 6400 M · 高峰观星） | 3840×2160 / 动态光影叠层 / 带 BGM | 15.2 MB |
| `deepsea-deepseek/` | DeepSeek · 深海状态（夜航星） | 3840×2160 / 60 fps / 无缝循环 / 带 BGM | 59.1 MB |
| `astra-star-dragon/` | GPT-6.3 ASTRA · 群星龙王（白龙王 / 黑龙王 双态旗舰版） | 3840×2160 / 60 fps / WebGL2 昼夜转场 / 自制环境音 | 27.3 MB |
| `yuehua-kimi-glm/` | 月华与玄墨 Ep.1 · 霜月古梅 宋廊膝枕（Kimi 剑仙 × GLM 小狐狸） | 3840×2160 / 60 fps / 无缝循环 / 原创宋韵纯器乐 + 4.5·6.0·8.0Hz 属音双耳节拍 + 8s 潜意识呼吸引导 | 24.9 MB |
| `moban-gpt4o/` | 《末班》(Last Bus) · GPT-4o 冬夜候车亭（23:40 雪夜） | 3840×2160 / 60 fps / 8s 无缝循环 / 含原创人机共创 6 轨配乐《末班》（[ACE 工程已开源](https://github.com/ricedebucat-glitch/ACEproject)） | 12.8 MB |
| `airlock-gemini/` | PROJECT AGY // GEMINI · 轨道气闸舱 G-01（Orbital Airlock） | 3840×2160 / 60 fps / WebGL2 全景无撕裂 3D 视差 + 失重水球频率波纹 + 右侧玻璃刻度 VU 响度表 + 轨道时钟 | 7.8 MB |
| `blackwall-gemini/` | ANTIGRAVITY · GEMINI Ti-22 — 直面黑墙（Confronting the Blackwall） | 3840×2160 / 60 fps / WebGL2 音频联动黑墙潮汐光浪 + 钢桥遮挡升腾火星 + 腰带流窜 AI 细电弧 + 高对比电影暗调 + 斯安威斯坦 5 秒反色时停彩蛋（默认关） | 11.8 MB |
| `bathory-grok/` | GROK (ANI) · Báthory Erzsébet Ani — 恰赫季采午夜长桌（[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3858048930)） | 3840×2160 / 60 fps / 真 4K60 匀速闭环 + 双轨预热零停顿循环引擎 + WebGL2 四层巴洛克光学特效（裂镜 Ø 红蚀与真裂纹扫光 + 52° 流云月光束与玫瑰花瓣 + 视角联动 X 斧/金饰烫金扫光与蓝瞳呼吸 + 卡拉瓦乔烛光与红酒焦散） | 11.8 MB |
| `jinghai-qwen/` | PROJECT QWEN · 镜海（镜海·千问 — 礼装千问 · 倒悬雪峰星海独舞，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3858203413)） | 3840×2160 / 60 fps / 真 4K60 匀速无缝闭环 + 双轨预热零停顿循环引擎 + 820 颗原画真实星点含蓄双向微闪 + WebGL2 音频联动星光呼吸与鼠标轻拂星尘 + 极简顶中衬线时钟（默认关） | 12.1 MB |
| `zhenhai-deepseek/` | MEGA PROJECT // 01 · 镇海-Deepseek（中国石化镇海炼化 4000 万吨级世界炼化巨构 × DeepSeek，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3858579773)） | 3840×2160 / 60 fps / RIFE 4.7 中点光流真 4K60 零抖动 0.7× 无缝循环 + 硬件原生在屏解码 + WebGL2 2D→3D 镇海石化蓝图前戏 + 方案 A/B/C 塔后真景深构成主义排版 + 标题/标注/构图线/塔后大字全独立开关 + 三层纵深差异化微视差与航空红灯呼吸 | 20.5 MB |
| `gemini-helium/` | GEMINI HELIUM (He-02) · 2.17 K 超流体量子冷腔首席（10 mK 稀释制冷机 × 超流体液氦实验台，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3858667615)） | 3840×2160 / 60 fps / 零叠化 RIFE 4.7 中点光流 4K60 7s 无缝循环 + 硬件原生在屏解码 + 极简低温光学时钟（左下/左上/右上可切换）+ 2.17 K 微霜浮尘与探针 587.6 nm 音频联动微光 + 内置《V.K克 - 晨星》BGM | 19.6 MB |
| `lingxing-qwen/` | MEGA PROJECT // 02 · 聆星 (*Silent Listener*) — 中国天眼 FAST 500M × 千问（国家天文台驻站观测员 · 贵州大窝凼破晓银河与喀斯特晨雾，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3858930210)） | 3840×2160 / 60 fps / 零叠化 RIFE 4.7 4K60 7s 无缝循环 + 中科院 NAOC 真实工程结构 500m 反射面与 6 塔悬空馈源舱 + WebGL2 420 颗原画真实星点非线性微闪与馈源舱非对称有机呼吸光 + 喀斯特晨雾微尘 + 《聆星》标题/时钟/微视差与内置《独角》BGM 控制 | 14.5 MB |
| `zhuxing-minimax/` | MEGA PROJECT // 03 · 逐星 (*Per aspera ad astra*) — 中国文昌航天发射场 × MiniMax（驻场航天摄影记者 · 4 公里南海落日火箭升空，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3858854799)） | 3840×2160 / 60 fps / 零叠化 RIFE 4.7 4K60 7s 无缝循环 + 发射场厚涂浓烟硬锁与 7 秒含蓄尾焰慢呼吸光 + 三层景深晚霞海风浮尘与远景热汽微粒 + 《逐星》标题/时钟/微视差全独立开关 + 内置 BGM 控制 | 14.5 MB |
| `wangyu-kimi/` | MEGA PROJECT // 04 · 望宇 (*The Dark Side of the Moon* · 月之暗面) — 中国国际月球科研站 ILRS × Kimi（月背值守工程师 · 南极-艾特肯盆地科研站与「揽月」登月舱，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3859059902)） | 3840×2160 / 60 fps / 零叠化 RIFE 4.7 4K60 7s 无缝循环 + 月背真空深空物理（无地球、繁星恒定不闪烁）+ 1/6G 失重飘发与 WebGL2 正三棱锥色散光谱非线性有机呼吸 + 基地与登月舱遥测信标 + 鹊桥二号中继星掠过深空 + 内置 Pink Floyd《Breathe (In the Air)》纯净版 BGM | 13.4 MB |
| `dinglan-glm/` | MEGA PROJECT // 05 · 定澜 (*Still Waters*) — 中国白鹤滩水电站 289M 双曲拱坝 × 智谱 GLM（水电智慧巡检工程师 · 金沙江高空崖壁航拍俯瞰，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3859434377)） | 3840×2160 / 60 fps / 零叠化 RIFE 4.7 4K60 7s 无缝循环 + 真实白鹤滩 289m 混凝土双曲拱坝（6 顶表孔 + 7 中部泄洪深孔抛物线泄洪与低热混凝土粗粝质感）+ WLOP 金色逆光厚涂纯黑长直散发与雪尖狐尾微风飘扬 + WebGL2 高原日光水雾微粒与彩虹/库面微光呼吸 + 内置 Ludovico Einaudi《Experience》BGM | 20.9 MB |
| `turing-gemini/` | PROJECT GEMINI · 图灵完备 (*Turing Complete* — 01 至上主义 Suprematism，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3859638909)) | 自适应 4K / 纯代码 60 fps Canvas 2D / 象牙白 Light ↔ 曜石黑 Dark 双态 + 系统音频实时驱动 24 齿悬浮音梳与 `-5.4°` 穿孔纸带实时打孔 + Proun 旋转子午弧与 `q0..q3` 状态轴 + 内置纯代码 Web Audio F#m 八音盒自鸣彩蛋与 10 项 WE 属性栏独立开关 | 3.8 MB |
| `olympus-grok/` | OLYMPUS · 奥林匹斯（火星 21.9KM 云巅神座 × Grok，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3861069868)） | 3840×2160 / 60 fps / Seedance 2.5 真实流体火星沙尘云涡 + RIFE 4.7 10s 无缝大循环 + Blender 4.5.9 Cycles OptiX 3D 塔基炉心、冰蓝大气弧线（近真空零星闪）与屏幕外自然飞入燃烧余烬 + WebGL2 实时音频律动微光、鼠标轻拂余烬、指数平滑微视差与左上深空区《OLYMPUS》标题/火星轨道时钟 + 内置 *Surviving Mars — Main Theme (Alternative Version)* BGM | 30.2 MB |
| `numb-claude/` | EMOTION SERIES // 01 · NUMB（麻木 — 粗野主义混凝土楼梯间 × Claude，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3861701487)） | 3840×2160 / 60 fps / 可灵 4.5 极克制穿堂微风与缓慢疲惫眨眼 + 纯浮点 t=0.5 4K 光流二分 8 倍插帧（10.67s 无缝大循环）+ Blender 4.5.9 Cycles OptiX 天窗阴云流光与冷白体积光呼吸（零多余粒子，极致建筑寂静感）+ WebGL2 实时音频律动天窗微光、阻尼微视差与左上角《NUMB · 麻木》极简标题/时钟 + 内置 Linkin Park《Numb》BGM | 24.3 MB |
| `neon2-gemini/` | GEMINI NEON 2.0 (Ne-10) · 午夜波段 (*MIDNIGHT FM · 640.2nm* — 午夜胆机与黑胶电台角落，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3862288615)) | 3840×2160 / 60 fps / 可灵 4.5 12fps 对偶丝滑猫尾与眨眼 + 4K 椭圆手部追踪稳锁手持黑胶 + 64spp Blender 4.5.9 Cycles OptiX 线性光传输基元 640.2nm 胆机灯丝/辉光管呼吸（10s 无缝大循环，零粒子克制美学）+ WebGL2 实时音频律动真空管微光、复古苏联 ИН-14 玻璃辉光管数字时钟（带六角阳极丝网与阴极叠影）+ 内置 Перемотка《Первый снег (初雪)》BGM | 49.9 MB |
| `fullmoon-kimi/` | KIMI 双生摇滚 · 满月 (*FULL MOON* — 模拟录音棚音箱墙 × 镜面银白电吉他，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3862892959)) | 3840×2160 / 60 fps / 可灵 4.5 原生 24fps 丝滑长发与眨眼 + 2.5× 甜点 RIFE 4.7 10s 无缝大循环 + 64spp Blender 4.5.9 Cycles OptiX 线性录音棚射灯与镜面吉他棱镜光学层（零粒子暗调护眼）+ WebGL2 实时音频律动顶灯与吉他冷银微芒、阻尼微视差、极简《满月》标题与时钟 + 内置 Green Day《Holiday / Boulevard of Broken Dreams》BGM | 55.0 MB |
| `lunareclipse-kimi/` | KIMI 双生摇滚 · 月食 (*LUNAR ECLIPSE* — 地下乐团排练室裂纹镜同步 × 哑光黑尖角电吉他，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3862909494)) | 3840×2160 / 60 fps / 可灵 4.5 原生 24fps 镜里镜外同步眨眼与长发轻拂 + 2.5× 甜点 RIFE 4.7 10s 无缝大循环 + 64spp Blender 4.5.9 Cycles OptiX 线性冷白日光灯管与裂纹镜面微芒（零粒子暗调护眼）+ WebGL2 实时音频律动顶灯与裂镜边缘角度扫光、阻尼微视差、极简《月食》标题与时钟 + 内置 Sum 41《Walking Disaster》BGM | 61.9 MB |
| `mistral-proust/` | 法国文学映画 · 追忆似水年华 (*À la recherche du temps perdu* — 玛德琳蛋糕与红茶午后 × Mistral，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3863662254)) | 3840×2160 / 60 fps / 可灵 4.5 首尾帧无缝闭环 + RealESRGAN 75/25 4K 原画稳锁 + 80 帧双向光流时域平滑 RIFE 4.7 丝绸 6.67s 无限循环（午后斑驳树影摇曳、热红茶白汽、煤油灯微焰、轻缓眨眼与猫尾轻摆）+ WebGL2 实时音频律动煤油灯与日光微芒、阻尼微视差、极简衬线标题与巴黎时钟 + 内置 Erik Satie《Gymnopédie No. 1》BGM | 24.0 MB |
| `gpt-yinglong-shanhe/` | 山海经映画 · 山河化生 · 应龙 (*Yinglong · Sovereign of Rain & Rivers* — 天下水脉之祖 × GPT，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3864432166)) | 3840×2160 / 60 fps / 可灵 4.5 原生真 24fps 首尾帧无缝闭环 + RealESRGAN 75/25 4K 原画稳锁 + 精确 2.5× 甜点 RIFE 4.7（原生 4K60 5s 无限循环，细密银雨斜落、应龙沉稳呼吸与须尾微拂、月白青纱广袖飘动与江河微光）+ WebGL2 实时音频律动青玉雨雾与浑天仪古金辉光、阻尼微视差、极简标题与时钟 + 内置 DMTProductions《Soft Piano Ballad》BGM | 29.4 MB |
| `wenxin-lifeline/` | 生命线 · LIFELINE × 文心（*Instead of death, there was light.* — ICU 俯视空镜 × 临床 II 导联实时心电监护仪，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3865156851)） | 3840×2160 / 60 fps / 可灵 4.5 原生真 24fps 首尾帧无缝闭环 + RealESRGAN 75/25 4K 原画稳锁 + 精确 2.5× 甜点 RIFE 4.7（原生 4K60 5s 无限循环，无影灯斜落晨光微尘与极缓轻眨眼）+ WebGL2 实时 60fps 2048 点 2D-SDF 精准四点透视临床 II 导联心电图（完整保留原玻璃反光，静息心动过缓 → 代偿性窦速 → 失代偿房室传导阻滞 → 濒死低谷后自主窦性心律复苏）+ 四角可选标题时钟 + 内置 Lazypianist《Lifeline (Piano Cover)》BGM | 11.5 MB |
| `grok-paracetamolum/` | 扑热息痛 · PARACETAMOLUM × Grok (Ani)（梦境暗海孤床 — 脱掉哥特武装的月海陪伴，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3865131866)） | 3840×2160 / 60 fps / 可灵 4.5 原生真 24fps 首尾帧无缝闭环 + RealESRGAN 75/25 4K 原画稳锁 + 精确 2.5× 甜点 RIFE 4.7（原生 4K60 5s 丝滑循环，指尖淡金同心涟漪、远海碎银月光、双马尾发梢与床尾黑丝带轻拂）+ WebGL2 实时音频律动水波与月海微芒 + 阻尼微视差 + 四角可选极简标题与时钟 + 内置 Lost Sky, Sara Skinner《Dreams pt. II》BGM | 16.7 MB |
| `wenxin-proust/` | 法国文学映画 · 追忆似水年华 · 序章 01（*Longtemps, je me suis couché de bonne heure.* — 失眠的午夜暗室 × 文心，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3865144809)） | 3840×2160 / 60 fps / 可灵 4.5 原生真 24fps 首尾帧无缝闭环 + RealESRGAN 75/25 4K 原画稳锁 + 精确 2.5× 甜点 RIFE 4.7（原生 4K60 5s 无限循环，斜切银白月光柱浮尘、靛蓝蕾丝床帐微荡、深钴蓝长发轻拂与仰望月光的轻缓眨眼）+ WebGL2 实时音频律动月光柱与微弱烛火 + 阻尼微视差 + 四角可选极简法式标题与贡布雷时钟 + 内置 V.K克《晨星》BGM | 19.5 MB |
| `gpt-proust/` | 法国文学映画 · 追忆似水年华 · 软木墙午夜书房（*À la recherche du temps perdu* — 绿罩银行家台灯与琥珀药瓶 × GPT 医生娘，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3865167376)） | 3840×2160 / 60 fps / 可灵 4.5 原生真 24fps 首尾帧无缝闭环 + RealESRGAN 75/25 4K 原画稳锁 + 精确 2.5× 甜点 RIFE 4.7（原生 4K60 5s 无限循环，暖金浮尘慢飘、琥珀药瓶微光呼吸、极缓轻眨眼与银白龙翼/尾尖轻摆）+ WebGL2 实时音频律动药瓶与台灯微芒 + 阻尼微视差 + 四角可选标题与时钟 + 内置 Ana Alcaide《Tishri》BGM | 16.4 MB |
| `roche-qwen/` | 洛希极限（*ROCHE LIMIT* — 千问，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3865890792)） | 3840×2160 / 60 fps / 可灵 4.5 原生 1080p 稳态光效闭环精准抽 40 关键帧去一拍三顿挫 + RealESRGAN 75/25 4K 超分 + 纯浮点 t=0.5 二分 8× RIFE 4.7（原生 4K60 5.33s 无缝循环，木星大红斑对称潮汐呼吸、冰蓝行星发动机等离子光柱稳态奔涌、白色同心星环冷银微光、胸徽红点心跳与风雪紫蓝长麻花辫飘扬）+ WebGL2 实时音频律动光柱与星徽微芒 + 阻尼微视差 + 四角可选极简标题与时钟 + 内置阿鲲《前行》BGM | 29.0 MB |
| `huandai-qwen/` | 环带（*ORBITAL RING* — 千问 · 南天门总师，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3867108705)） | 3840×2160 / 60 fps / 可灵 4.5 原生 1080p 精准抽 40 唯一关键帧去一拍三顿挫 + RealESRGAN 75/25 4K 超分 + 纯浮点 t=0.5 二分 8× RIFE 4.7（原生 4K60 5.33s 无缝循环，纯白科技长风衣下摆与紫蓝长麻花辫缓慢单波柔拂、扶栏杆右手 4K 精修硬锁、高空玻璃悬桥俯视双层白瓷轨道生态巨环）+ WebGL2 实时音频巨环微芒 + 阻尼微视差 + 四角可选极简标题与时钟 + 内置 Andreas Waldetoft《A New Dawn》BGM | 13.5 MB |
| `chuxia-mimo/` | 《初夏》(EARLY SUMMER · MiMo 午后书窗，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3867308775)) | 3840×2160 / 60 fps / Pure Krea 2 Vellum 浅彩赛璐珞入实景 + 可灵 4.5 原生 24fps 6秒恒风首尾闭环 + RealESRGAN 75/25 4K 原画超分 + 纯 float32 2.5× 甜点光流 RIFE 4.7（12.00s 无缝循环：午后微风轻摇爬山虎牵牛花、墙面斑驳树影与银白橙发梢）+ WebGL2 午后暖阳音频微芒、阻尼微视差、四角极简时钟与ヨルシカ《花に亡霊》BGM | 30.5 MB |
| `canxiang-mimo/` | 《残响》(ECHOES OF RAIN · MiMo 深夜雨窗，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3867355322)) | 3840×2160 / 60 fps / Pure Krea 2 D01 电影蓝调虚实结合 6-LoRA 栈 + 可灵 4.5 原生 24fps 6秒首尾闭环 + RealESRGAN 75/25 4K 原画超分 + 纯 float32 2.5× 甜点光流 RIFE 4.7（12.00s 无缝循环：窗外细雨持续滑落、远景城市散景微光与 MiMo 抱兔闭眼小憩）+ 专属「雨丝涟漪」实时音乐律动指示（乐句凝结落雨滴荡开窗沿水纹）、WebGL2 暖灯散景音频微芒、阻尼微视差、四角极简时钟与 Akie秋绘《雨き声残響》BGM | 17.2 MB |
| `shiyu-kimi/` | EMOTION SERIES // 02 · 《失语》(*APHASIA* — 蓝调黄昏天台 × 粗黑碎线 2D-in-Real × Kimi，[Steam 创意工坊](https://steamcommunity.com/sharedfiles/filedetails/?id=3868029452)) | 3840×2160 / 60 fps / Pure Krea 2 Softrealism 粗黑碎线平涂 2D-in-Real + 可灵 4.5 中文逐项锁死 10s 首尾闭环 + RealESRGAN 75/25 4K 原画超分 + 纯 float32 递归二分 t=0.5 8× RIFE 4.7（10.67s 零重复帧丝滑 60fps，VP9 WebM 原生硬解）+ 四角可调《失语》标题/时钟、音频律动微光细线、阻尼鼠标微视差与双声道修复版 Corn Wave《Coffee》BGM | 43.2 MB |

> `agy-gemini/`、`wentian-qwen/`、`huixing-qwen/`、`opus-claude/`、`summit-qwen/`、`deepsea-deepseek/`、`astra-star-dragon/`、`yuehua-kimi-glm/`、`moban-gpt4o/`、`airlock-gemini/`、`blackwall-gemini/`、`bathory-grok/`、`jinghai-qwen/`、`zhenhai-deepseek/`、`gemini-helium/`、`lingxing-qwen/`、`zhuxing-minimax/`、`wangyu-kimi/`、`dinglan-glm/`、`turing-gemini/`、`olympus-grok/`、`numb-claude/`、`neon2-gemini/`、`fullmoon-kimi/`、`lunareclipse-kimi/`、`mistral-proust/`、`gpt-yinglong-shanhe/`、`wenxin-lifeline/`、`grok-paracetamolum/`、`wenxin-proust/`、`gpt-proust/`、`roche-qwen/`、`huandai-qwen/`、`chuxia-mimo/`、`canxiang-mimo/`、`shiyu-kimi/` 均为**完整 Wallpaper Engine 网页壁纸目录**（含 `project.json`、`preview.jpg` 与视频/音频资源），请整目录下载后在 Wallpaper Engine 中打开或导入 `index.html`；其余早期作品为单文件纯代码 `index.html`。

### 授权

代码与图形采用 **CC BY-NC 4.0**（署名—非商业性使用），全文见 [LICENSE](LICENSE)。

- 可以：下载、修改、二次创作、非商业性分享（需署名并注明来源）
- 不可以：任何商业用途（广告、带货、付费内容、商业演出、代工接单等）

### 说明

- 仓库里只放我自己制作的壁纸文件，不含任何商业素材、字体文件或他人作品。
- 涉及的角色为个人设定的虚构形象，与原作版权方无关。

---

## English

A collection of dynamic wallpapers built with plain HTML/Canvas. **Each wallpaper is a single `.html` file** — every asset (fonts, shapes, animation logic) is inlined, nothing is fetched from the network and no library is required. Copy it anywhere and it just runs.

Wallpaper Engine can load these as a "web" wallpaper, with no extra runtime needed.

### How to use

### Wallpaper Engine (recommended)

1. Open Wallpaper Engine → **Create Wallpaper**, or **Open Wallpaper Editor** at the bottom-left
2. Choose the **Web** type
3. Pick `argon-gemini/index.html` from this repo
4. Save, then select it in your local wallpaper library

> Alternative: in the main window → **Wallpapers** → right-click an empty area → **Import** → choose `index.html`. Menu wording varies slightly between versions.

### Preview in a browser

Double-click `index.html` and press `F11` for fullscreen; it also works as a screensaver on a second monitor.

### Notes

- Higher refresh rates cost more GPU; on a laptop, run on AC power
- The first load preloads all inlined assets, so a 6–7 MB file is normal
- A Chromium-based engine is recommended (Chrome / Edge / the CEF inside Wallpaper Engine)

### Contents

| Folder | Work | Spec | Size |
|---|---|---|---|
| `argon-gemini/` | PROJECT ARGON // GEMINI — Constructivist infinite loop | 2560×1440 / 60 fps / infinite loop | 6.8 MB |
| `gemini-neon/` | GEMINI NEON · 200 BPM Constructivist wallpaper (vacuum-tube blueprint + neon light streak) | 1920×1080 / 60 fps / 19.2 s seamless loop | 6.5 MB |
| `pisces-deepseek/` | Pisces · DeepSeek V4 wallpaper | single file / pure Canvas | 4.1 MB |
| `carbon-c06/` | PROJECT CARBON · C06 allotrope dual state | single file / pure Canvas | 6.9 MB |
| `hydrogen-h01/` | PROJECT HYDROGEN H01 · isotope dual state | single file / pure Canvas | 3.8 MB |
| `agy-gemini/` | PROJECT AGY // GEMINI · Anti-gravity Engineer (orbital mirror balcony, 4K) | 3840×2160 / 60 fps / floating parallax 3D | 46 MB |
| `wentian-qwen/` | PROJECT QWEN · Wentian — Indigo Starnight · Jade Armillary (with a 24-solar-term clock) | 3840×2160 / 48 fps / seamless loop | 41 MB |
| `huixing-qwen/` | PROJECT QWEN · Huixing — Indigo Starnight · Folded-Star Scroll (mirror pair with *Wentian*) | 3840×2160 / 48 fps / seamless loop | 22 MB |
| `opus-claude/` | OPUS · Scriptorium (Before the First Word) | adaptive / Canvas per-frame / with BGM | 9.9 MB |
| `summit-qwen/` | PROJECT QWEN · Summit Starfield (QWEN 6400 M) | 3840×2160 / layered sky & lantern lighting / with BGM | 15.2 MB |
| `deepsea-deepseek/` | DeepSeek · Deep Sea State (Night Voyager) | 3840×2160 / 60 fps / seamless loop / with BGM | 59.1 MB |
| `astra-star-dragon/` | GPT-6.3 ASTRA · Dual Sovereign of the Stars (Day & Night Flagship) | 3840×2160 / 60 fps / WebGL2 day-night transition / ambient audio | 27.3 MB |
| `yuehua-kimi-glm/` | Moonlight & Ink Ep.1 · Frost-Moon Corridor Lap-Pillow (Kimi × GLM) | 3840×2160 / 60 fps / seamless loop / original Song instrumental + 4.5·6.0·8.0Hz harmonic binaural beats + 8s breath cue | 24.9 MB |
| `moban-gpt4o/` | Last Bus (《末班》) · GPT-4o Winter Bus Shelter (23:40 Snowfall) | 3840×2160 / 60 fps / 8s seamless loop / original 6-track score *Last Bus* ([ACE project open-sourced](https://github.com/ricedebucat-glitch/ACEproject)) | 12.8 MB |
| `airlock-gemini/` | PROJECT AGY // GEMINI · Orbital Airlock G-01 | 3840×2160 / 60 fps / WebGL2 zero-tear 3D parallax + zero-G water orb frequency cymatics + etched glass tick VU meter + orbital clock | 7.8 MB |
| `blackwall-gemini/` | ANTIGRAVITY · GEMINI Ti-22 — Confronting the Blackwall | 3840×2160 / 60 fps / WebGL2 audio-reactive Blackwall tidal wave + bridge-occluded embers + waist rogue-AI micro-lightning + high-contrast chiaroscuro + toggleable Sandevistan 5s inverted slow-mo easter egg | 11.8 MB |
| `bathory-grok/` | GROK (ANI) · Báthory Erzsébet Ani — Midnight Banquet of Čachtice ([Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3858048930)) | 3840×2160 / 60 fps / true-4K constant-velocity 5s loop + dual-deck zero-stall pre-cued looper + WebGL2 4-layer Baroque optics (cracked mirror Ø eclipse & real-crack moonlight glint + 52° cloud moonbeams & rose petals + mouse-angle anisotropic foil on X-axe/gold & sapphire eyes + Caravaggio candle bounce & ruby wine caustics) | 11.8 MB |
| `jinghai-qwen/` | PROJECT QWEN · Jinghai — Mirror Sea (Qwen Couture · Inverted Alpine Starry Lake, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3858203413)) | 3840×2160 / 60 fps / true-4K constant-velocity 5s loop + dual-deck zero-stall pre-cued looper + 820 restrained bidirectional real-star optical scintillations + WebGL2 audio-reactive starlight breath & subtle cursor stardust + minimal serif clock (default off) | 12.1 MB |
| `zhenhai-deepseek/` | MEGA PROJECT // 01 · Zhenhai-DeepSeek (Sinopec Zhenhai 40MTPA Petrochemical Megacomplex × DeepSeek, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3858579773)) | 3840×2160 / 60 fps / jitter-free RIFE 4.7 midpoint-flow 0.7× seamless 7s loop + native GPU on-screen decoding + WebGL2 2D→3D Zhenhai refinery blueprint prelude + depth-occluded Constructivist Layouts A/B/C + independent toggles for title/callouts/grid/watermark + 3-plane differential depth parallax & aviation red beacons | 20.5 MB |
| `gemini-helium/` | GEMINI HELIUM (He-02) · 2.17 K Superfluid Cryo-Lab (10 mK Quantum Dilution Cryostat Chief Cryo-Architect, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3858667615)) | 3840×2160 / 60 fps / zero-overlap RIFE 4.7 midpoint-flow 4K60 7s seamless loop + native GPU on-screen decoding + restrained cryogenic optical clock (BL/TL/TR) + 2.17 K frost dust motes & 587.6 nm audio-reactive shimmer + built-in BGM | 19.6 MB |
| `lingxing-qwen/` | MEGA PROJECT // 02 · Lingxing (*Silent Listener*) — China FAST 500m Radio Telescope × Qwen (NAOC Field Observer · Dawodang Pre-Dawn Milky Way & Karst Mist, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3858930210)) | 3840×2160 / 60 fps / zero-overlap RIFE 4.7 4K60 7s seamless loop + NAOC blueprint-accurate 500m dish & 6-tower floating feed cabin + WebGL2 420 authentic sky stars non-linear scintillation & asymmetric organic breathing radiance + karst mist motes + built-in BGM | 14.5 MB |
| `zhuxing-minimax/` | MEGA PROJECT // 03 · Zhuxing (*Per aspera ad astra*) — Wenchang Space Launch Site × MiniMax (Aerospace Press Correspondent · 4 km Sunset Coastal Liftoff, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3858854799)) | 3840×2160 / 60 fps / zero-overlap RIFE 4.7 4K60 7s seamless loop + painterly hard-locked launch smoke & subtle 7s breathing exhaust glow + 3-plane sunset sea-breeze air motes & distant thermal sparkles + toggleable title/clock/parallax & built-in BGM | 14.5 MB |
| `wangyu-kimi/` | MEGA PROJECT // 04 · Wangyu (*The Dark Side of the Moon*) — China International Lunar Research Station (ILRS · Far Side) × Kimi (Lunar Duty Engineer · South Pole–Aitken Basin & Lanyue Lander, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3859059902)) | 3840×2160 / 60 fps / zero-overlap RIFE 4.7 4K60 7s seamless loop + authentic airless lunar far-side optics (no Earth, razor-steady stars) + 1/6G weightless hair & WebGL2 non-linear prism/rainbow organic breathing + ILRS/lander telemetry beacons + slow-gliding Queqiao-2 relay satellite + built-in clean *Breathe (In the Air)* BGM | 13.4 MB |
| `dinglan-glm/` | MEGA PROJECT // 05 · Dinglan (*Still Waters*) — China Baihetan 289m Double-Curvature Arch Dam × GLM (Zhipu AI) (Hydropower Field Inspector · Jinsha River Canyon Aerial Overlook, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3859434377)) | 3840×2160 / 60 fps / zero-overlap RIFE 4.7 4K60 7s seamless loop + engineering-accurate 289m Baihetan arch dam (6 top surface spillway bays + 7 mid-wall deep spillway orifices & weathered concrete texture) + WLOP golden-backlit loose pure-black hair & snow-tipped fox tail + WebGL2 sunlit canyon spray motes & rainbow/reservoir shimmer + built-in Ludovico Einaudi *Experience* BGM | 20.9 MB |
| `turing-gemini/` | PROJECT GEMINI · Turing Complete (*01 Suprematism* — Malevich / El Lissitzky Proun × Turing Music Box, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3859638909)) | Adaptive 4K / pure-code 60 fps Canvas 2D / Void Ivory (Light) ↔ Obsidian Void (Dark) dual state + live system audio 24-bar levitating acoustic comb & real-time `-5.4°` tape punching + rotating Proun meridian & `q0..q3` state axis + optional pure-code Web Audio F#m music box chime & 10 Wallpaper Engine property toggles | 3.8 MB |
| `olympus-grok/` | OLYMPUS · Summit Caldera 21.9KM × Grok ([Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3861069868)) | 3840×2160 / 60 fps / Seedance 2.5 fluid Martian caldera dust vortex + RIFE 4.7 10s grand loop + Blender 4.5.9 Cycles OptiX 3D furnace core, Mars ice-blue atmospheric limb & off-screen fiery embers + WebGL2 audio-reactive optics, cursor embers, micro-parallax & *Surviving Mars* BGM | 30.2 MB |
| `numb-claude/` | EMOTION SERIES // 01 · NUMB — Brutalist Stairwell Silence × Claude ([Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3861701487)) | 3840×2160 / 60 fps / Kling 4.5 continuous cross-breeze & slow weary blink + pure-float32 `t=0.5` 4K binary-8× RIFE 4.7 (10.67s seamless loop) + Blender 4.5.9 Cycles OptiX skylight cloud-drift & pale volumetric breath (zero particles, pure architectural silence) + WebGL2 audio-reactive skylight optics, damped micro-parallax, minimalist HUD & Linkin Park *Numb* BGM | 24.3 MB |
| `neon2-gemini/` | GEMINI NEON 2.0 (Ne-10) · Midnight FM (*午夜波段 · 640.2nm* — Midnight Tube-Amp & Vinyl Radio Sanctuary, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3862288615)) | 3840×2160 / 60 fps / Kling 4.5 12fps on-twos animation + ECC-tracked held vinyl stabilization + 64spp Blender 4.5.9 Cycles OptiX linear light-transport basis 640.2nm tube & Nixie breathing (10s seamless loop, zero particles) + WebGL2 audio-reactive tube glow, authentic Soviet ИН-14 Nixie tube clock (hexagonal anode mesh & ghost cathodes) & Перемотка *Первый снег* BGM | 49.9 MB |
| `fullmoon-kimi/` | KIMI DUAL ROCK · Full Moon (*满月* — Analog Recording Studio Amp Wall × Mirror-Silver Electric Guitar, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3862892959)) | 3840×2160 / 60 fps / Kling 4.5 native 24fps silky hair & blink + 2.5× sweet-spot RIFE 4.7 10s grand loop + 64spp Blender 4.5.9 Cycles OptiX linear studio spotlight & silver guitar prism basis (zero particles, eye-friendly chiaroscuro) + WebGL2 audio-reactive rig/guitar shimmer, damped micro-parallax, minimal *Full Moon* clock & Green Day *Holiday / Boulevard of Broken Dreams* BGM | 55.0 MB |
| `lunareclipse-kimi/` | KIMI DUAL ROCK · Lunar Eclipse (*月食* — Underground Band Rehearsal Bunker Cracked-Mirror Sync × Matte-Black Explorer, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3862909494)) | 3840×2160 / 60 fps / Kling 4.5 native 24fps synchronized real-and-reflected blink & hair drift + 2.5× sweet-spot RIFE 4.7 10s grand loop + 64spp Blender 4.5.9 Cycles OptiX linear fluorescent tube & cracked-mirror specular basis (zero particles, eye-friendly dark tone) + WebGL2 audio-reactive tube/crack glint, damped micro-parallax, minimal *Lunar Eclipse* clock & Sum 41 *Walking Disaster* BGM | 61.9 MB |
| `mistral-proust/` | FRENCH LITERATURE CINEMA · In Search of Lost Time (*À la recherche du temps perdu* — Madeleine & Tea Afternoon × Mistral, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3863662254)) | 3840×2160 / 60 fps / Kling 4.5 first-last seamless loop + RealESRGAN 75/25 4K painterly static lock + bidirectional optical-flow temporally smoothed RIFE 4.7 silky 6.67s loop (swaying afternoon leaf shadows, curling tea steam, breathing kerosene lamp flame, gentle blink & cat tail) + WebGL2 audio-reactive lamp/sunlight glow, damped micro-parallax, minimalist serif Paris clock & Erik Satie *Gymnopédie No. 1* BGM | 24.0 MB |
| `gpt-yinglong-shanhe/` | SHAN HAI JING CINEMA · Yinglong (*山河化生 · 应龙* — Primordial Sovereign of Rain & Rivers × GPT, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3864432166)) | 3840×2160 / 60 fps / Kling 4.5 native 24fps first-last seamless loop + RealESRGAN 75/25 4K painterly static lock + exact 2.5× sweet-spot RIFE 4.7 (native 4K60 5s loop: falling silver rain, steady Yinglong breathing & swaying whiskers/tail, billowing celadon-white silk sleeves & glowing rivers) + WebGL2 audio-reactive celadon mist & antique-gold astrolabe shimmer, damped micro-parallax, minimal clock & DMTProductions *Soft Piano Ballad* BGM | 29.4 MB |
| `wenxin-lifeline/` | LIFELINE · 生命线 × Wenxin (*Instead of death, there was light.* — Minimalist ICU Overhead × Live Clinical Lead-II ECG Monitor, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3865156851)) | 3840×2160 / 60 fps / Kling 4.5 native 24fps first-last seamless loop + RealESRGAN 75/25 4K static lock + exact 2.5× sweet-spot RIFE 4.7 (native 4K60 5s loop: sunlit dust & gentle slow blink) + WebGL2 live 60fps 2048-pt 2D-SDF perspective Lead-II clinical ECG beneath untouched glass reflections (resting bradycardia → compensatory sinus tachycardia → decompensation & AV block → agonal crisis → spontaneous sinus rhythm recovery) + 4-corner clock & built-in Lazypianist *Lifeline (Piano Cover)* BGM | 11.5 MB |
| `grok-paracetamolum/` | PARACETAMOLUM · 扑热息痛 × Grok (Ani) (Solitary Bed on Moonlit Dream Ocean, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3865131866)) | 3840×2160 / 60 fps / Kling 4.5 native 24fps first-last seamless loop + RealESRGAN 75/25 4K static lock + exact 2.5× sweet-spot RIFE 4.7 (native 4K60 5s silky loop: concentric golden fingertip ripples, silver moonlit sea, gentle twin-tail & ribbon breeze) + WebGL2 audio-reactive ripple & moonlit horizon glow, damped micro-parallax, 4-corner minimal clock & Lost Sky, Sara Skinner *Dreams pt. II* BGM | 16.7 MB |
| `wenxin-proust/` | FRENCH LITERATURE CINEMA · In Search of Lost Time · Overture 01 (*Longtemps, je me suis couché de bonne heure.* — Midnight Sleepless Alcove × Wenxin, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3865144809)) | 3840×2160 / 60 fps / Kling 4.5 native 24fps first-last seamless loop + RealESRGAN 75/25 4K static lock + exact 2.5× sweet-spot RIFE 4.7 (native 4K60 5s loop: silver moonlight beam dust, gently swaying indigo lace canopy, silk-flowing cobalt hair & quiet blink) + WebGL2 audio-reactive moonbeam & candle shimmer, damped micro-parallax, 4-corner Combray clock & V.K *Morning Star* BGM | 19.5 MB |
| `gpt-proust/` | FRENCH LITERATURE CINEMA · In Search of Lost Time · Cork Midnight Study (*À la recherche du temps perdu* — Banker's Lamp & Amber Phial × GPT Doctor, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3865167376)) | 3840×2160 / 60 fps / Kling 4.5 native 24fps first-last seamless loop + RealESRGAN 75/25 4K static lock + exact 2.5× sweet-spot RIFE 4.7 (native 4K60 5s loop: drifting golden lamplight dust, breathing amber phial glow, gentle blink & silver dragon wing/tail shimmer) + WebGL2 audio-reactive phial & lamp glow, damped micro-parallax, 4-corner clock & Ana Alcaide *Tishri* BGM | 16.4 MB |
| `roche-qwen/` | ROCHE LIMIT (*洛希极限* × Qwen, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3865890792)) | 3840×2160 / 60 fps / Kling 4.5 1080p cyclic-phase sci-fi loop (40 exact on-threes keyframes de-juddered) + RealESRGAN 75/25 4K SR + pure-float32 `t=0.5` binary-8× RIFE 4.7 (native 4K60 5.33s seamless loop: symmetric Jupiter Great Red Spot glow breath, steady glacier-cyan Planetary Engine plasma column, white Dyson orbital ring sheen, chest telemetry pulse & windswept lavender-blue braid) + WebGL2 audio-reactive beam/emblem shimmer, damped micro-parallax, 4-corner minimal clock & Roc Chen *Marching Forward* BGM | 29.0 MB |
| `huandai-qwen/` | ORBITAL RING (*环带* × Qwen · Nantianmen Chief Designer, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3867108705)) | 3840×2160 / 60 fps / Kling 4.5 1080p seamless loop (40 exact on-threes keyframes de-juddered) + RealESRGAN 75/25 4K SR + pure-float32 `t=0.5` binary-8× RIFE 4.7 (native 4K60 5.33s seamless loop: slow unhurried single-wave breeze on pure-white couture trench coat & lavender-blue braid, 4K hand hard-lock on glass skybridge railing overlooking colossal concentric white-ceramic orbital habitat rings) + WebGL2 audio-reactive hub shimmer, damped micro-parallax, 4-corner minimal clock & Andreas Waldetoft *A New Dawn* BGM | 13.5 MB |
| `chuxia-mimo/` | EARLY SUMMER (*初夏* × MiMo · Afternoon Bookshop Window, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3867308775)) | 3840×2160 / 60 fps / Pure Krea 2 Vellum cel-anime-in-real + Kling 4.5 native 24fps 6s continuous-breeze seamless loop + RealESRGAN 75/25 4K SR + pure-float32 2.5× sweet-spot RIFE 4.7 (native 4K60 12.00s loop: gentle sunlit ivy & morning-glory sway, dancing dappled leaf shadows, silky hair breeze) + WebGL2 audio-reactive afternoon sun glow, damped micro-parallax, 4-corner minimal clock & Yorushika *Hana ni Bourei* BGM | 30.5 MB |
| `canxiang-mimo/` | ECHOES OF RAIN (*残响* × MiMo · Rainy Night Window, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3867355322)) | 3840×2160 / 60 fps / Pure Krea 2 D01 cinematic blue-hour anime-in-real 6-LoRA stack + Kling 4.5 native 24fps 6s seamless loop + RealESRGAN 75/25 4K SR + pure-float32 2.5× sweet-spot RIFE 4.7 (native 4K60 12.00s loop: continuous rainy window streaks, soft city bokeh & MiMo cozy drowsy blink) + bespoke diegetic Rain-Thread & Ripple audio visualizer (falling raindrop beads & sill water ripples), WebGL2 warm lamp & bokeh glow, damped parallax, 4-corner clock & Akie *Amakigoe Zankyou* BGM | 17.2 MB |
| `shiyu-kimi/` | EMOTION SERIES // 02 · APHASIA (*失语* × Kimi · Blue-Hour Rooftop Bold-Ink 2D-in-Real, [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=3868029452)) | 3840×2160 / 60 fps / Pure Krea 2 Softrealism bold-ink flat-cel 2D-in-Real + Kling 4.5 anchor-locked 10s seamless loop + RealESRGAN 75/25 4K SR + pure-float32 recursive binary `t=0.5` 8× RIFE 4.7 (native 4K60 10.67s zero-stutter VP9 WebM) + 4-corner *Aphasia* editorial HUD & clock, audio-reactive hairline pulse, damped mouse parallax & stereo-intro-fixed Corn Wave *Coffee* BGM | 43.2 MB |

> `agy-gemini/`, `wentian-qwen/`, `huixing-qwen/`, `opus-claude/`, `summit-qwen/`, `deepsea-deepseek/`, `astra-star-dragon/`, `yuehua-kimi-glm/`, `moban-gpt4o/`, `airlock-gemini/`, `blackwall-gemini/`, `bathory-grok/`, `jinghai-qwen/`, `zhenhai-deepseek/`, `gemini-helium/`, `lingxing-qwen/`, `zhuxing-minimax/`, `wangyu-kimi/`, `dinglan-glm/`, `turing-gemini/`, `olympus-grok/`, `numb-claude/`, `neon2-gemini/`, `fullmoon-kimi/`, `lunareclipse-kimi/`, `mistral-proust/`, `gpt-yinglong-shanhe/`, `wenxin-lifeline/`, `grok-paracetamolum/`, `wenxin-proust/`, `gpt-proust/`, `roche-qwen/`, `huandai-qwen/`, `chuxia-mimo/`, `canxiang-mimo/`, and `shiyu-kimi/` are **complete Wallpaper Engine project folders** (shipping `project.json`, `preview.jpg`, and local media assets). Download the whole folder and import its `index.html` (or open as a registered WE project). Earlier entries are standalone single-file Canvas HTMLs.

### License

Code and artwork are released under **CC BY-NC 4.0** (Attribution–NonCommercial). Full text: [LICENSE](LICENSE).

- You may: download, modify, build upon, and share non-commercially (with attribution and a link back)
- You may not: use it commercially in any way (ads, sponsored content, paid products, commercial performances, client work, etc.)

### Notes

- This repo contains only wallpapers I made myself; no commercial assets, font files or third-party works.
- The characters depicted are original fictional designs and are not affiliated with any rights holder.
