// The plan's two paid tiers and the free one, as the pricing page and the
// Worker's /api/pay/plan both state them: $3.99/month, first month $1.99,
// $39.90/year (about $3.33 a month).
export type PlanTier = {
  id: "free" | "pro" | "pro-annual";
  name: string;
  priceUsd: number;
  period: "none" | "month" | "year";
  introUsd?: number;
  monthlyEquivalent?: number;
  savePct?: number;
  features: string[];
};

export const PLAN_TIERS: PlanTier[] = [
  {
    id: "free",
    name: "免费版",
    priceUsd: 0,
    period: "none",
    features: [
      "6 种药的时间表，页面里加到主屏幕也能用",
      "页面开着时到点通知与响铃",
      "一键导出 .ics，导进手机日历让系统闹钟叫你",
      "点一下记下已吃或跳过，最近 3 个月记录可翻可打印",
    ],
  },
  {
    id: "pro",
    name: "完整版",
    priceUsd: 3.99,
    period: "month",
    introUsd: 1.99,
    features: [
      "40 种药、3 份照护档案",
      "关掉页面也响的云端提醒",
      "8 台设备同步同一份药表与记录",
      "4 位家人一起看，漏服时所有人都收到通知",
      "36 个月记录，每月 30 份 PDF 复诊报表",
    ],
  },
  {
    id: "pro-annual",
    name: "完整版",
    priceUsd: 39.9,
    period: "year",
    monthlyEquivalent: 3.33,
    savePct: 17,
    features: [
      "40 种药、3 份照护档案",
      "关掉页面也响的云端提醒",
      "8 台设备同步同一份药表与记录",
      "4 位家人一起看，漏服时所有人都收到通知",
      "36 个月记录，每月 30 份 PDF 复诊报表",
    ],
  },
];
