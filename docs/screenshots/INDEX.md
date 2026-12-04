# 截图索引（每张证明哪条 AC）

采集方式：微信开发者工具模拟器（测试号 appid），页面路由 pkg-resource/my-publish/index，入口参数 tab 造状态；
页面 data 与存储值另由自动化脚本读回，日志见 docs/checks/03-ac-states.log。全部数据为虚构演示数据。

| 文件 | 证明内容 | 对应 AC |
| --- | --- | --- |
| tab-draft.jpg | 草稿 Tab，计数 2，操作「继续编辑 / 删除」 | AC1 |
| tab-reviewing.jpg | 审核中 Tab，计数 1，操作「查看」 | AC1 |
| tab-published.jpg | 已上架 Tab，计数 12；橙色「即将到期」（res-pub-01，到期 2026-12-07）；蓝色「同事发布」（园区路演厅） | AC1 |
| tab-rejected.jpg | 已驳回 Tab，计数 1，卡片内显示驳回原因 | AC1 |
| tab-offline.jpg | 已下架 Tab，计数 1，操作「修改后重新提交」 | AC1 |
| tab-expired.jpg | 已过期 Tab，计数 1，操作「续期」并提示需重新审核 | AC1 |
| loadmore-page2.jpg | 上拉加载第二页：第一页 10 条 + 第二页 2 条 = 12 条（before=10 after=12 page=2） | AC1 辅助（分页） |
| loadmore-end.jpg | 列表到底显示「没有更多了」 | AC1 辅助（分页） |
| dialog-delete.jpg | 删除二次确认弹窗，含「删除后不可恢复」与「再想想 / 删除」 | AC2 |
| sheet-offline-reason.jpg | 下架前先选原因，4 项单选 | AC2 |
| dialog-offline-confirm.jpg | 带已选原因的下架二次确认弹窗 | AC2 |
| after-offline.jpg | 下架成功后：已上架 11、已下架 2，当前 Tab 列表同步刷新 | AC3 辅助 |
| empty-draft.jpg | 草稿 Tab 独立空态（文案 + 副提示，且与其它 Tab 不同） | 需求「每 Tab 独立空态」 |
| empty-expired.jpg | 已过期 Tab 独立空态（另一套文案） | 需求「每 Tab 独立空态」 |
| edit-step2-rejected.jpg | 已驳回「查看原因并修改」进入发布第 2 步，回显驳回原因与标题/类型/分类/有效期 | AC1 辅助（已驳回操作） |
| ac3-after-delete-tabs.jpg | 删除后 Tab 计数：2/1/12/1/1/1 → 1/1/12/1/1/1，合计 18 → 17 | AC3 |
| ac3-my-badge.jpg | 「我的」页读同一存储键，显示「待处理 3 条 / 角标 3 · 共 17 条」 | AC3 |
