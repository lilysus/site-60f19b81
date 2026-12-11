# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
- 2026-12-03 · 免费版加第 7 种药被拒时，除了提示话术，同屏必须有带 data-upgrade 的升级卡并链到 /pricing，写明完整版最多 40 种药与价格；前 6 种药的打卡与日历导入必须照常可用。 — why: mon-accept-3 / D15 的冻结验收点名这一处；上一版只 setError 一句话，质检因此拦了上线。 (from run_fecbafd7-8f8-infra-qa)
- 2026-12-02 · 首页工具的结果区在访客输入前不许预先摆一张排好的时间表或打卡记录；示例药表只能由访客点一下就填进输入框，再由工具真算。 — why: 平台规则与本站首页验收都点名了「输入前结果区不得预置做好的示例结果」，而首页 done 条件要求结果随访客输入出现。 (from run_897401de-202-design)

## Product decisions
- 2026-12-03 · Maker chose build: On / (the med-schedule tool) two things must be true when this is done, with no other page's copy or prices changed and prices only as the pricing contract stat — why: The only launch blocker is a built-page defect on the home tool: at the free tier's 6-medication limit the tool answers the 7th medication with a bare error string, so a visitor on 7+ medications is stopped with no route to the paid plan. T (from run_fecbafd7-8f8-infra-qa)
- 2026-12-03 · 家人协作/「把时间表发给家人」是完整版的付费权益，第一版不做免费分享链接，首页与工具也不得把它写成免费功能；价格页照实说这部分在完整版里。 — why: PRD 1.169 与竞品对照第 3 行把家人监督列为 skip（随完整版上线），定价合同 D11/D12 正卖「一个人设好，其他人打开同一个链接就能看」；免费送分享查看会与付费档自相矛盾（D06）。差异化检查把这条标为 missing，但它是「第一版不做、付费卖」，不是构建漏做。 (from run_fecbafd7-8f8-infra-qa)

## Open issues
_(none yet)_

## Lessons
- 2026-12-11 · 在 /（原生工具页）上报 paywall_shown 只由埋点漏斗（lib/shipsite-funnel.js）负责：升级卡带 data-shipsite-paywall data-shipsite-moment="limit"，SiteChrome 挂 SiteEvents 使漏斗在原生页运行；MedScheduleTool 里不得再手工 reportEvent("paywall_shown")，否则每次展示双份。 — why: owner 要求 strat-2026-12-11-5857c873 补 paywall_shown：修法是把 SiteEvents 挂进 SiteChrome（原生页原本没有漏斗）并删掉站点自己的那条 paywall_shown，浏览器实测卡出现时恰好一条 paywall_shown + cta_click，链接带 sfr/moment。 (from run_a82b05a2-b6e)
- 2026-12-10 · 导出埋点（export）在真机浏览器上端到端已验证：Playwright 走完排表→下载 .ics / 打印，D1 里 ics+print 的 export 行都落库（preview 库 2026-12-10 07:57/08:02 四条）。QA 那轮「后台没有 export」是因为 QA 会话从未触发下载处理器（D1 里连 export 的 POST 都没有，只有 page_view/task_start/tool_use），不是代码 — why: post-launch 平台记录「下载为何没被记下来」；两轮排查确认埋点正常、复现不出缺陷，下一轮 QA 或修复不必重查代码。 (from run_046c7262-7f6)
- 2026-12-10 · 工具的「开始/下载」埋点已补：task_start（每次排表提交成功时发，带 entry_mode/med_count/device_class）与 export（format ics/print）在 MedScheduleTool.tsx 里，写入 D1 shipsite_events；QA 查漏记事件时直接查这张表。 — why: post-launch 检查指出后台只有浏览/完成、缺「开始」「下载」；本轮已修并在 dev Worker 上端到端验证（Playwright 走完工具+下载，D1 出现两行新事件），下一轮不必重学。 (from run_d1e82860-00d)
- 2026-12-05 · Copy-agent copy can link to pages that don't exist: content/iphone.json shipped with three href="/guide/" links (no such route). Before rendering a new page, hold every href in its copy against lib/site-config.json route — why: This run had to fix three /guide/ hrefs (→ /privacy/, /iphone/#compare) in otherwise-frozen copy; the internal-link check counts nav-invisible dead hrefs as blocking, and a repair that misses one costs a whole QA round. (from run_ca7c1153-4b9)
- 2026-12-05 · 免费/付费档的记录保留承诺有三处必须一起改：content/pricing.json（免费卡正文 + 对比表"记录保留"格）、lib/plans.ts 的权益行、backend/pay.mjs 的 FREE_LIMITS——/api/pay/plan 的 history_days/history_months 必须和页面文案一致。免费档现在承诺最近 7 天（history_days: 7），完整版 36 个月不动。 — why: 本轮修复 D06（价格页承诺 3 个月、工具只有 7 天历史）：页面文案改了但 backend/pay.mjs 的 facts 还写 history_months: 3，差点漏掉第三处；QA 的 facts 检查按确定性读取比对页面与 /api/pay/plan。 (from run_08ac4227-de9)
- 2026-12-05 · The doc pages (/privacy/, /terms/) get their heading sizes from TWO .doc-body rules in components/native/recipe-styles.ts: the token rule near line 277 and a later hard-coded block near line 494 — the later one wins. Any — why: A28: /privacy/ section heads stayed 22px because the 22px came from the late block while the token rule already said var(--step-4); measuring computed styles on the built page was the only way to see which rule actually applied. (from run_8f60190e-f99)
- 2026-12-03 · 首页工具的升级卡由 limitHit 这个状态控制，不要用 error === strings["tool.errorMeds"] 判断；任何会清掉 error 的地方（加药成功、填示例、改药名）都必须同时 setLimitHit(false)。 — why: 第 7 种药被拒后，清错误的地方很多；只靠提示文字比对，卡会跟着别处的 setError("") 一起消失或在不该出现时出现。QAA 复检 mon-accept-3 只数 [data-upgrade]，状态没跟上就又成 0。 (from run_140452f8-75f)
