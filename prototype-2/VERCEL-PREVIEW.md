# NexusPlay Project 2 · Vercel Preview 验收

## 站点与部署边界

两个 Vercel Project 分别使用 `prototype-1` 和 `prototype-2` 作为 Root Directory，分别构建、预览和绑定域名。Prototype 1 构建仍读取同一仓库的 Prototype 2 共享源码与依赖锁文件。两个根目录应来自同一源码版本。

旧问卷指向 `nexusplay-dun.vercel.app/?design=1` 和 `?design=2`，这两个 URL 共用一个域名。以 Vercel Dashboard 的 Domains 记录确认两个原项目的域名映射后，沿用现有项目和绑定。旧问卷域名应继续服务原页面，除非另行批准迁移。当前独立构建固定各自的设计。

## 配置与发布步骤

| 位置 | 配置 |
| --- | --- |
| 现有两个 Vercel 项目 | Framework 为 Vite，Node.js 24.x，Root Directory 分别为 `prototype-1` 和 `prototype-2`，输出为 `dist`。Prototype 1 打开 **Include source files outside of the Root Directory**。保留仓库中的安装和构建命令。 |
| 两个前端项目的 Preview 环境 | `VITE_PAIRING_URL=https://<pairing-host>`。这是公开的后端 HTTPS origin，仅填写 scheme 和 hostname（必要时加端口）。改值后重新构建。Socket.IO 握手使用 `wss://<pairing-host>/socket.io/`。 |
| 独立 Node.js 24 Web Service | 使用 `prototype-2`，安装 `npm ci --omit=dev`，启动 `npm run pairing`，1 个实例，健康检查 `/health`。 |
| 独立服务环境 | `NODE_ENV=production`、`HOST=0.0.0.0`、`PORT` 使用平台提供值，`PAIRING_ORIGINS=https://<preview-a>,https://<preview-b>`，按实际访问域名填写完整 HTTPS origins。域名必须精确匹配，包含协议，无尾斜杠、路径、查询或通配符。 |

1. 获得发布确认后，在现有两个项目用非生产分支或经确认的源码上传生成 Preview。记录供测试者实际打开的 Preview 域名。若开启 Deployment Protection，用有权限的手机登录或使用该项目允许的分享方式。分享链接的参数仅供访问，白名单只填 origin。
2. 为 Preview 预置独立服务及两个前端环境变量。若预览域名只有在首次构建后才知道，先创建预览，再补齐后端允许列表并重启后端。前端后端地址如改变，则重新构建两个 Preview。现有生产域名、环境变量和 DNS 保持当前配置。
3. 完成下表后另行确认是否发布生产。获准后为生产配置单独设置生产域名白名单及 `VITE_PAIRING_URL`，再从原项目发布，保留原域名。项目的本地开发代理继续使用本机 3102，仅供开发。Preview 和 Production 可用独立后端隔离测试会话。
4. `VITE_*` 会出现在浏览器构建中。部署保护参数、账户令牌和其他密钥保留在相应服务的管理界面。

## Preview 测试矩阵

| 环境 | 操作与通过条件 |
| --- | --- |
| 每个 Preview、桌面和真实手机 | 直接打开并刷新 `/games`、`/games/elden-ring`、`/compare`、`/recommendations`、`/library`、`/guides`、`/showroom`、`/mobile/a`、`/mobile/b`、移动详情和筛选、`/usability-test/results`。Prototype 1 另查 `/news`、`/calendar`。均应进入相应页面，访问不存在的图片应返回 404。 |
| 静态资源与第三方 | 在 DevTools 查看 `/_app/` JS/CSS 的类型和 immutable 缓存，`/assets/` 图片的类型和短缓存，刷新后 HTML 引用仍正确。核对六个预告片的官方频道、可嵌入播放、静音与失败回退；逐页点击店铺、来源和攻略链接，检查目标游戏、地区及授权/登录要求。 |
| 真实跨网配对 | 电脑打开任一 Preview 的 Showroom，手机用另一 Preview 的 `/mobile/a/controller` 输入码；切换游戏、旋转、缩放和重置，确认两端同步。解除配对后用 B 重跑。使用手机蜂窝网络再跑一次，确认前端和后端都是公网连接。 |
| 生命周期与隔离 | 两个桌面窗口生成两组码，分别控制；交叉操作时另一组保持不变。试无效码、10 分钟过期码和刷新换码。掉线后在服务识别断开起 90 秒内重连；超过期限或服务重启时，界面应提示并允许重新配对。 |
| 服务配置 | 访问 HTTPS `/health`，连接时检查浏览器 Network → WS 中实际目标是后端 `/socket.io/`、状态 101。未加入白名单的浏览器来源应被拒绝。服务暂时不可用时，展厅本地控制和浏览仍可用。 |

## 方案与费用

当前推荐单实例 Node.js，因为现有配对状态和连接对象都存在同一进程。Vercel Functions 的 WebSocket 已正式可用，但连接会在 Function 到达最大时长时关闭，重连和手机连接可能落到不同实例。即使 Socket.IO 只使用 WebSocket，跨实例仍需共享配对状态及 TTL、消息转发、恢复协议与一致性验证。单独 Node.js 仍会在重启或重新部署时丢失内存会话。参见 [Vercel WebSocket](https://vercel.com/docs/functions/websockets)、[函数时长](https://vercel.com/docs/functions/configuring-functions/duration)、[Socket.IO adapter](https://socket.io/docs/v4/adapter) 和 [Render WebSockets](https://render.com/docs/websocket)。

截至 2026-11-12，Vercel Hobby 为 US$0（受用途及配额限制），Pro 标价 US$20/月起。Render Free 为 US$0，有配额和空闲休眠；Starter 标价 US$7/月起，流量和税费依账单。课堂可先用免费额度，试验前检查健康端点、冷启动及账户配额。此项目的单实例方案无需额外数据库。参见 [Vercel 定价](https://vercel.com/pricing)、[Render 定价](https://render.com/pricing) 和 [Render Free 限制](https://render.com/docs/free)。

本地验证：两个独立 HTTPS 构建产物已通过页面刷新、资源 MIME、缓存规则、缺失资源 404、跨来源 WSS 与 A/B 控制。生产构建缺少后端地址时，控制器显示配置提示且不发起连接。协议测试覆盖来源白名单、配对过期、隔离与重连。两个站点的本地静态图片引用（218／219）均存在。官方预告片实播和失败回退已用 Chrome 抽测。360 个非 YouTube 数据外链已做 HEAD 扫描。Steam Community 改用 GET 复查后，118 个地址中 86 个返回 200、32 个返回 429。其他站点的 403、超时、地区限制和页面目标待用真实浏览器核对。HTTP 成功响应只能证明地址有响应。

旧站点只读检查有 HTTP 响应。两个新版的实际 Preview 部署、Vercel 边缘响应、手机公网配对及真实设备视频表现等待发布批准和人工验收。

