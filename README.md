# 会员空间平台小程序 · 我的发布（pkg-resource/my-publish）

分包页 `pkg-resource/my-publish/index` 的完整实现：六个状态 Tab、按状态区分的操作、二次确认、计数与角标同步、上拉加载与下拉刷新、每 Tab 独立空态。数据全部来自本地 mock，接口约定与真实后端一致，接入时只需替换 `services/resource.ts`。

## 技术栈

- 微信小程序原生（WXML/WXSS/TS），TS 由 `useCompilerPlugins: ["typescript"]` 编译
- TDesign 小程序组件 `tdesign-miniprogram@1.18.0`（tabs / tab-panel / tag / button / icon / loading）
- 单元测试 vitest 2.1.8 + TypeScript 5.6.3

## 运行

```powershell
npm install
npm run build:npm          # 把 tdesign 产物复制到 miniprogram/miniprogram_npm
```

用微信开发者工具导入仓库根目录（`project.config.json` 的 `miniprogramRoot` 为 `miniprogram/`）。工程使用测试号 appid，无需真实 AppID。

配置只从环境变量读取，缺一个就构建失败，没有内置默认值：

```powershell
$env:MINI_APP_API_BASE="https://<接口域名>/v1"
$env:MINI_APP_ENV="dev"      # dev | test | prod
npm run gen:config           # 生成 miniprogram/config.generated.ts（不提交）
```

缺任何一个变量时 `npm run gen:config` 打印 `[ConfigError] 缺少必需的环境变量：...` 并以 1 退出；`MINI_APP_ENV` 不在枚举内、或接口地址不是 https 同样抛 ConfigError。校验逻辑在 `miniprogram/core/config.ts`，由 `tests/config.test.ts` 实测。

## 测试

```powershell
npm run typecheck            # tsc --noEmit
npm test                     # vitest run
npm run verify:reverse       # 反向对照：改坏 → 变红 → 还原 → 变绿
```

当前结果：`Test Files 10 passed (10)`、`Tests 94 passed (94)`；类型检查 exit_code=0。证据在 `docs/checks/`。

## 目录

```
miniprogram/
  core/            纯逻辑（不依赖 wx，全部被单测覆盖）
    constants.ts   六状态、Tab 顺序与各自空态文案、7 天预警阈值、存储键
    types.ts       资源、summary、列表响应、角标类型
    expiry.ts      自然日到期天数计算与橙色预警判定
    status.ts      各状态可用操作与状态流转图
    summary.ts     计数规整、待处理数、角标文案、操作后计数修正
    badge.ts       角标状态构建与写入（存储 + tabBar）
    permissions.ts 同事发布判定
    view-model.ts  列表项展示模型（标签、指标、时间、到期文案）
    paging.ts      分页状态与去重追加
    flows.ts       删除/下架确认文案、下架原因、续期提示
    config.ts      环境变量配置校验（缺一个就抛 ConfigError）
    mock/store.ts  18 条虚构数据与增删改查
  services/        resource / session / badge 的 wx 适配层
  pages/           资源广场与「我的」页
  pkg-resource/    my-publish（本单页面）与 publish-edit（发布第 2 步）
tests/             10 个测试文件
scripts/           build-npm / gen-config / gen-checks / reverse-control
docs/checks/       证据日志
docs/screenshots/  截图
```

## 六个状态 Tab 与单页多入口

六个 Tab 是同一个页面实例的不同状态，页面支持入口参数 `tab`，取值 `draft|reviewing|published|rejected|offline|expired`。切换 Tab 与带参进入走同一套渲染与校验路径（`onLoad` → `onTabChange` → `refresh`），不绕过任何判定。

`project.config.json` 的 `condition` 已为六个 Tab 各配一个编译模式，便于直接打开指定状态取证。

## 接口约定（mock 与真实实现一致）

- `GET /api/v1/resources/mine?status=&page=&page_size=` → `{ items, total, page, pageSize, hasMore, summary }`
- `GET /api/v1/resources/mine/summary` → `{ counts: { draft, reviewing, published, rejected, offline, expired }, updatedAt }`
- `POST /api/v1/resources/{id}/offline`（body：`reason`）、`POST /api/v1/resources/{id}/renew`、`POST /api/v1/resources/{id}/resubmit`、`DELETE /api/v1/resources/{id}`

对接点在 `miniprogram/services/resource.ts`：把 `createResourceService()` 的实现换成 `wx.request` 即可，页面与纯逻辑层不需要改动。

## 反向对照

`npm run verify:reverse` 会在临时副本里逐个改坏三处关键实现（7 天预警阈值、删除确认里的不可恢复措辞、角标写存储），跑对应用例确认转红，再还原确认转绿。记录在 `docs/checks/04-reverse-control.log`。

## 已知边界

- 未接入真实后端与登录态：`services/session.ts` 直接返回演示身份。
- 微信开发者工具模拟器不能导出视频，AC3 用截图 + 页面数据断言替代录屏，同时有单测覆盖。
- 发布页只实现第 2 步回显（本单范围是「已驳回/已下架」进入修改并回显），第 1 步与资源创建不在本单范围。
