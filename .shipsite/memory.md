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
_(none yet)_
