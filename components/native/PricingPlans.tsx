"use client";

import { useState } from "react";
import type { UiStrings } from "../../lib/ui-strings";
import { PLAN_TIERS, type PlanTier } from "../../lib/plans";

type Props = {
  strings: UiStrings;
  freeCta: { label: string; href: string };
  labels: Record<string, string>;
};

function PaidCard({
  tier,
  strings,
  ctaLabel,
  hidden,
}: {
  tier: PlanTier;
  strings: UiStrings;
  ctaLabel: string;
  hidden: boolean;
}) {
  const annual = tier.id === "pro-annual";
  const amount = annual ? tier.monthlyEquivalent ?? 0 : tier.introUsd ?? tier.priceUsd;

  return (
    <article className="plan plan-featured" hidden={hidden}>
      <div className="plan-head">
        <h3>{tier.name}</h3>
        <span className="plan-badge">{strings["site.planRecommended"]}</span>
      </div>
      <p className="plan-price">
        <span className="price-big">${amount.toFixed(2)}</span>
        <span className="price-unit">{strings["site.planPerMonth"]}</span>
        {annual ? null : <span className="price-strike">${tier.priceUsd.toFixed(2)}</span>}
      </p>
      {annual ? (
        <p className="price-save">
          {strings["site.planSave"]} · {strings["site.planBilledYearly"]}
        </p>
      ) : (
        <p className="price-note">{strings["site.planThen"]}</p>
      )}
      <ul className="plan-list">
        {tier.features.map((feature) => (
          <li key={feature}>{feature}</li>
        ))}
      </ul>
      <p className="plan-coming">{strings["billing.comingSoon"]}</p>
      <a className="btn btn-secondary btn-block" href="/contact/">
        {strings["billing.notify"]}
      </a>
    </article>
  );
}

export default function PricingPlans({ strings, freeCta, labels }: Props) {
  const [billing, setBilling] = useState<"monthly" | "annual">("monthly");
  const free = PLAN_TIERS.find((tier) => tier.id === "free");
  const monthly = PLAN_TIERS.find((tier) => tier.id === "pro");
  const annual = PLAN_TIERS.find((tier) => tier.id === "pro-annual");
  if (!free || !monthly || !annual) return null;

  return (
    <>
      <div className="billing-line">
        <div className="seg" role="group" aria-label={strings["billing.aria"]}>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={billing === "monthly"}
            onClick={() => setBilling("monthly")}
          >
            {strings["billing.monthly"]}
          </button>
          <button
            type="button"
            className="seg-btn"
            aria-pressed={billing === "annual"}
            onClick={() => setBilling("annual")}
          >
            {strings["billing.annual"]}
          </button>
        </div>
        <p className="billing-note">
          {billing === "annual" ? strings["site.planAnnualNote"] : strings["site.planMonthlyNote"]}
        </p>
      </div>
      <div className="plans">
        <article className="plan">
          <div className="plan-head">
            <h3>{free.name}</h3>
          </div>
          <p className="plan-price">
            <span className="price-big">$0</span>
          </p>
          <p className="price-note">{strings["site.planFreeNote"]}</p>
          <ul className="plan-list">
            {free.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <a className="btn btn-secondary btn-block" href={freeCta.href}>
            {freeCta.label}
          </a>
        </article>
        <PaidCard
          tier={monthly}
          strings={strings}
          ctaLabel={labels[monthly.id] ?? strings["site.planRecommended"]}
          hidden={billing !== "monthly"}
        />
        <PaidCard
          tier={annual}
          strings={strings}
          ctaLabel={labels[annual.id] ?? strings["site.planSave"]}
          hidden={billing !== "annual"}
        />
      </div>
    </>
  );
}
