// Every word this site's code writes for a visitor lives here, by key.
// Pages pass uiStringsFor(language) to client components as props; a client
// component never imports lib/site-config.
export type UiStrings = Record<string, string>;

const ZH: UiStrings = {
  "skip.toMain": "跳到主要内容",
  "nav.aria": "主导航",
  "nav.menu": "菜单",
  "nav.close": "关闭菜单",
  "nav.signIn": "登录",
  "nav.openTool": "打开工具",
  "brand.home": "吃药提醒首页",

  "foot.brandNote": "打开网页就能排好今天的药，到点提醒。",
  "foot.copy": "© {year} 吃药提醒",
  "foot.builtWith": "本站由 ShipSite 托管",

  "tool.name": "药名",
  "tool.dose": "剂量",
  "tool.time": "时间",
  "tool.time2": "再一个时间（可选）",
  "tool.namePlaceholder": "例如：阿莫西林",
  "tool.dosePlaceholder": "例如：0.5g，1 片",
  "tool.timePlaceholder": "HH:MM",
  "tool.addTime": "再加一个时间",
  "tool.timeField": "第 {n} 个时间",
  "tool.primary": "排好今天的药",
  "tool.primaryNotReady": "填药名，排时间表",
  "tool.nameHint": "先填药名，例如：阿莫西林",
  "tool.exampleBtn": "试一个例子：二甲双胍 500 mg，每天两次",
  "tool.exampleCredit": "示例数据，不是医嘱",
  "tool.exampleFilled": "示例已填好，按「排好今天的药」看今天的时间表。",
  "nav.skip": "跳到主要内容",
  "tool.ctaClosing": "填好药名和时间，排今天的药",
  "tool.primaryWorking": "正在排…",
  "tool.errorName": "先填药名，时间表才能排出来",
  "tool.errorTime": "时间要写成 24 小时制，例如 08:00 或 20:30。",
  "tool.errorTooMany": "一次最多加 8 个时间。",
  "tool.errorMeds": "免费版最多 6 种药，先把一种从时间表里去掉，再加新的。",
  "tool.formTitle": "今天要吃的药",
  "tool.today": "今日 {done}/{total} 已确认",
  "tool.emptyTitle": "还没有药",
  "tool.emptyBody": "填好上面的药名和时间，点「排好今天的药」，今天的剂量格就出现在这里。",
  "tool.example": "照这个例子填一份",
  "tool.exampleName": "二甲双胍",
  "tool.exampleDose": "500 mg，1 片",
  "tool.taken": "已吃",
  "tool.skipped": "跳过",
  "tool.undo": "撤销",
  "tool.takenAt": "{time} 已吃",
  "tool.skippedAt": "{time} 跳过",
  "tool.removeMed": "从时间表里去掉 {name}",
  "tool.reminderDefault": "第一次到点前，浏览器会问一次通知权限；允许后才会响。",
  "tool.reminderAllow": "开启浏览器通知",
  "tool.reminderAllowed": "浏览器通知已开启，页面在后台也会弹出来。",
  "tool.reminderDenied": "浏览器拦下了通知，页面开着时仍会在顶部提醒。",
  "tool.reminderUnsupported": "这个浏览器不支持系统通知，页面开着时仍会在顶部提醒。",
  "tool.reminderNow": "现在该吃 {name}（{dose}）",
  "tool.reminderDismiss": "知道了",
  "tool.exportIcs": "导出日历文件（.ics）",
  "tool.printReport": "打印历史摘要",
  "tool.saved": "药表保存在这台设备的浏览器里。",
  "tool.icsEmpty": "先排好一个时间，才有日历可导出。",
  "tool.icsDone": "日历文件已生成，导入手机日历即可每天提醒。",
  "tool.reportTitle": "最近 7 天服药摘要",
  "tool.reportRange": "{from} 至 {to}",
  "tool.reportEmpty": "最近 7 天还没有打卡记录。",
  "tool.reportTaken": "已吃 {n} 次",
  "tool.reportSkipped": "跳过 {n} 次",
  "tool.reportRate": "按时确认率 {n}%",
  "tool.reportDoses": "{total} 次计划服药",
  "tool.reportPrinted": "摘要已送到打印对话框。",
  "tool.reportNothing": "还没有打卡记录，先在时间表上点「已吃」或「跳过」。",
  "tool.planBadgeFree": "免费版",
  "tool.upgradeLine": "免费版最多 6 种药；完整版再加关页也响的云端提醒与多设备同步。",
  "tool.upgradeLink": "看看完整版",

  "contact.name": "称呼（可选）",
  "contact.email": "邮箱",
  "contact.emailHint": "用来接收回复",
  "contact.message": "要告诉我们的事",
  "contact.messagePlaceholder": "例如：9 月 3 日晚上 8 点的二甲双胍提醒没有响，iPhone 14，Safari，通知权限是允许的。",
  "contact.submit": "发送留言",
  "contact.sending": "正在发送…",
  "contact.ok": "留言已经存下，我们会回复到你写的邮箱。",
  "contact.fail": "这次没有发出去，请稍后再试。",
  "contact.errorEmail": "请填一个能收到回复的邮箱。",
  "contact.errorMessage": "写一句要我们帮的事，至少 10 个字。",
  "contact.privacyTitle": "留言存在哪里",
  "contact.privacyBody": "留言发到本站自己的服务器，只用来回复你。用药时间表和打卡记录不随留言发出，它们仍只在这台设备上。",

  "billing.aria": "计费周期",
  "billing.monthly": "按月",
  "billing.yearly": "按年",
  "billing.perMonth": "/月",
  "billing.firstMonth": "首月",
  "billing.then": "之后 {price}/月",
  "billing.billedYearly": "按年 {price} 计费",
  "billing.save": "省 {n}%",
  "billing.free": "免费",
  "billing.forever": "一直免费",
  "billing.paused": "付费通道正在接通：现在免费版可以完整排药、提醒和打卡，开放后按上面的价格计费。",
  "billing.comingSoon": "即将开放",
  "billing.notify": "开放购买后通知我",
  "billing.planFree": "免费版",
  "billing.planPro": "完整版",

  "doc.toc": "本页目录",
  "doc.updated": "最后更新 {date}",
  "doc.backToTool": "回到用药时间表",

  "cta.final": "排好今天的药",
  "cta.backTop": "回到本页工具",
  "meta.pageNav": "本页导航"
};

export function uiStringsFor(language?: string | null): UiStrings {
  // The site publishes one language today; the key reads as the site does.
  void language;
  return ZH;
}

/** Replace {name} placeholders in one string. */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : match,
  );
}
