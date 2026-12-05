# NexusPlay Project 2 最终验收与课堂演示

## 验收清单

| 要求 | 代码位置 | 本地演示入口 | 验证依据 |
| --- | --- | --- | --- |
| 八站演示导航、桌面和移动入口、随时退出 | `src/pages/P2Demo.tsx`、`src/components/navigation/DemoGuide.tsx`、`src/app/DemoProvider.tsx` | [/demo](http://127.0.0.1:5175/demo) | `P2Demo.test.tsx` 验证实际路由、退出、移动入口和实验隔离。Chrome 走完八站、配对及 390–1920px |
| 发现、详情、比较、推荐和收藏管理 | `src/pages/P2Games.tsx`、`P2GameDetails.tsx`、`P2Compare.tsx`、`P2Recommendations.tsx`、`P2Library.tsx` | [/games](http://127.0.0.1:5175/games) | `P2Compare.test.tsx`、`P2Recommendations.test.tsx`、`P2Library.test.tsx`；真实页面演示回归 |
| 3D 展厅与双端状态 | `src/pages/P2Showroom.tsx`、`src/components/showroom/ShowroomViewport.tsx`、`ShowroomPairing.tsx` | [/showroom](http://127.0.0.1:5175/showroom) | `P2Showroom.test.tsx`；Chrome WebGL 与不支持 WebGL 时的封面模式 |
| 手机连接、游戏同步、触控视角和断线恢复 | `src/pages/P2Controller.tsx`、`server/pairing.mjs` | [/controller](http://127.0.0.1:5175/controller) | `server/pairing.test.mjs`；独立 Chrome 会话通过真实 Socket.IO 连接并执行控制；实体设备待验证 |
| 双移动端六屏与三级导航 | `src/mobile/MobileApp.tsx`、`mobile.css` | [A](http://127.0.0.1:5175/mobile/a) · [B](http://127.0.0.1:5175/mobile/b) | `MobileApp.test.tsx`；Chrome 验证两套界面的 Home、Discover、Filters、Details、Compare 和 Controller。示例层级为 Home → Discover → Filters 或 Details |
| 至少六种自定义 GUI | `src/mobile/MobileApp.tsx`、`src/pages/P2Controller.tsx` | [移动 Discover](http://127.0.0.1:5175/mobile/a/discover) | 两套均可用搜索框、类型芯片、平台选择、预算滑杆、比较托盘和 3D 触控板。可滑动精选属于 A |
| A/B 记录、统计与 CSV | `src/pages/P2Study.tsx`、`src/utils/p2Study.ts` | [/usability-test](http://127.0.0.1:5175/usability-test) · [/usability-test/results](http://127.0.0.1:5175/usability-test/results) | `P2Study.test.tsx`；Chrome 验证两轮顺序、问卷、统计与下载。自动化样本位于临时浏览器；真实参与者待招募 |

## 电脑与实体手机验收

1. 在 Prototype 2 根目录的两个终端分别执行 `npm run pairing` 和 `npm run dev:lan`。电脑和手机加入同一个 Wi‑Fi。用 `ipconfig` 查看电脑无线网卡的 IPv4 地址。
2. 在电脑打开 `http://<电脑IPv4>:5175/demo`，启动桌面演示，到第 7 站。保持这个 Showroom 标签页打开。
3. 手机在浏览器打开展厅显示的 Phone link，或访问 `http://<电脑IPv4>:5175/controller` 后输入六位码。按 Connect，确认两端都显示已连接且游戏名称一致。
4. 从手机换游戏、拖动旋转、缩放、重置。在 90 秒内关闭并恢复手机 Wi‑Fi，确认重新连接和控制恢复。最后用手机 Unpair 或电脑 Disconnect phone。
5. 在实体手机分别打开 `/mobile/a`、`/mobile/b`，检查返回、筛选、比较横向滚动和触控。正式采集用独立浏览器配置，从 `/usability-test` 开始，交替安排 A→B、B→A；结束后从该浏览器导出 CSV。

## 课堂备用方案

- **教室网络禁止设备互访**：在同一台电脑用 Showroom 和 Controller 两个标签页演示真实 Socket.IO。保持主标签页打开，将 Controller 窗口缩窄。说明这是本机双窗口备用演示，实体手机网络仍待验收。
- **配对服务无响应**：确认 `npm run pairing` 在运行、`http://127.0.0.1:3102/health` 返回 OK。若服务仍不可用，用鼠标和展厅按钮展示旋转、缩放、切换与复位。
- **视频或 WebGL 不可用**：用首页截图和封面介绍游戏；展厅的封面模式仍可选游戏和打开详情。
- **没有实验数据**：展示任务启动、空状态和导出入口。若需要演示记录流程，用单独的临时浏览器，明确标为课堂演练，不作为研究结果。

## 建议 7 分钟路线

| 时间 | 操作 |
| --- | --- |
| 0:00–0:45 | Home 播放一段预告片，进入 Games |
| 0:45–2:10 | 搜索 Elden Ring，打开 Details，加入 Compare 并添加第二款 |
| 2:10–3:30 | Recommendations 设置平台和预算，将一款加入愿望单，在 Dashboard 确认 |
| 3:30–5:35 | Showroom 选游戏，保持展厅打开，用手机配对、切换、旋转、缩放和解除 |
| 5:35–7:00 | 快速展示 Design A/B；在 Usability Study 展示顺序选择、任务记录和 Results Dashboard |

Project 1 与 Project 2 的功能对照见 [PROJECT2-REPORT.md](./PROJECT2-REPORT.md)。
