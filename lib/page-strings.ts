// Page-level words this site's own code writes for a visitor, kept by key like
// lib/ui-strings.ts: the tool's labels live there, the pages, plans and forms
// live here. Client components receive the merged map as a prop.
import { uiStringsFor, type UiStrings } from "./ui-strings";

const EXTRA_ZH: UiStrings = {
  "site.homeLede": "写药名、剂量和每天的时间，今天的时间表就按钟点排好；点一下记下已吃或跳过。",
  "site.toolHeading": "排好今天的药",
  "site.toolHint": "先填一种药；一天吃两次，就再加一个时间。",
  "site.faqTitle": "常见问题",
  "site.tableChecked": "最后核对：",
  "site.tableSource": "对照来源",
  "site.pricingTrust": "价格以美元计，结账在支付商的托管页面完成；订阅随时可以取消。",
  "site.pricingTrustLink": "退款与取消写在条款里",
  "site.planRecommended": "推荐",
  "site.planMonthlyNote": "月付随时可以取消。首月 $1.99 只对第一次订阅。",
  "site.planAnnualNote": "年付一次付 $39.90，折合 $3.33/月，比按月省 17%。",
  "site.planThen": "之后 $3.99/月，随时可取消",
  "site.planBilledYearly": "按年 $39.90 计费",
  "site.planSave": "省 17%",
  "site.planPerMonth": "/月",
  "site.planPerYear": "/年",
  "site.planFreeNote": "不用信用卡，打开网页就能用。",
  "site.planManage": "管理或取消订阅",
  "site.planManageNote": "已经订阅：在支付商页面里换卡、改套餐或取消。",
  "site.formName": "怎么称呼你",
  "site.formNamePlaceholder": "例如：王阿姨",
  "site.formOptional": "选填",
  "site.formTopic": "问题类型",
  "site.formTopicReminder": "提醒没响",
  "site.formTopicLog": "记录不对",
  "site.formTopicBilling": "扣款或发票",
  "site.formTopicDelete": "删除我的数据",
  "site.formTopicOther": "其他",
  "site.formTitle": "写下你的问题",
  "site.formEmailPlaceholder": "例如：you@example.com",
  "site.formEmailHint": "回复就发到这个邮箱。",
  "site.step": "步骤",
  "site.contactReplyNote": "回复会发到你填的邮箱。发送后，状态行会写清留言有没有存下。",
  "site.pricingFinalTitle": "免费版今天就能用，不用信用卡",
  "site.contactFinalTitle": "还有别的问题？",
  "site.contactFinalBody": "写下你的问题就行；也可以先回到工具把今天的药排好。",
  "tool.time2": "再加一个时间",
  "billing.annual": "按年",
  "site.contactAsideTitle": "写之前先看一眼",
  "site.contactAsideBody": "回复会发到你填的邮箱。发送后，下面的状态行会写清留言有没有存下。",
  "site.contactAsidePrivacy": "表单只收你写的内容，用来回复这一件事。",
  "site.docToc": "本页内容",
  "site.docBack": "回到用药时间表",
  "site.docContact": "这一页没写清？去联系页问",
  "site.toolVerb": "排好今天的药",
  "site.manageEntry": "管理订阅",
  "site.priceToggleHint": "年付是同一套完整版，只是按年结账。",
};

export function siteStringsFor(language: string): UiStrings {
  return { ...uiStringsFor(language), ...EXTRA_ZH };
}
