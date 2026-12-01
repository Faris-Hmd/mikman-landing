"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion } from "framer-motion";

export interface LivePlan {
  id: string;
  name?: string;
  nameAr?: string;
  priceSdg?: number;
  priceUsd?: number;
  days?: number;
  maxRouters?: number;
  description?: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.mikman.net";
const TIER_KEYS = ["basic", "pro", "max"] as const;

export default function Plans({ initialPlans = {} }: { initialPlans?: Record<string, LivePlan> }) {
  const t = useTranslations("plans");
  const locale = useLocale();
  const isAr = locale === "ar";
  const staticTiers = t.raw("tiers") as {
    name: string;
    price: string;
    period: string;
    features: string[];
    cta: string;
    highlight: boolean;
  }[];

  const [livePlans, setLivePlans] = useState<Record<string, LivePlan>>(initialPlans);

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE}/api/users/plans`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data || !Array.isArray(data.plans)) return;
        const map: Record<string, LivePlan> = {};
        for (const p of data.plans as LivePlan[]) {
          if (p?.id) map[p.id.toLowerCase()] = p;
        }
        setLivePlans(map);
      })
      .catch(() => {
        // Silently fall back to static translation tiers
      });
    return () => {
      active = false;
    };
  }, []);

  const tiers = useMemo(() => {
    return staticTiers.map((tier, idx) => {
      const key = TIER_KEYS[idx];
      const live = key ? livePlans[key] : undefined;
      if (!live) return tier;

      const priceUsd = Math.round(
        live.priceUsd ?? (live.priceSdg ? live.priceSdg / 6000 : 0)
      );
      const nextPeriod =
        live.days && live.days !== 30
          ? isAr
            ? `/ ${live.days} يوم`
            : `/${live.days} days`
          : tier.period;

      const nextFeatures = [...tier.features];
      if (live.maxRouters && nextFeatures.length > 0) {
        nextFeatures[0] = isAr
          ? live.maxRouters === 1
            ? "جهاز مايكروتك واحد"
            : `حتى ${live.maxRouters} أجهزة مايكروتك`
          : live.maxRouters === 1
          ? "1 MikroTik router"
          : `Up to ${live.maxRouters} MikroTik routers`;
      }

      return {
        ...tier,
        price: `$${priceUsd}`,
        period: nextPeriod,
        features: nextFeatures,
      };
    });
  }, [staticTiers, livePlans, isAr]);

  return (
    <section id="plans" className="py-20 sm:py-24 relative overflow-hidden bg-bg/90 transition-colors duration-200">
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-14 sm:mb-16"
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-extrabold text-xs tracking-widest uppercase mb-3">
            {t("eyebrow")}
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-text-primary mb-4 tracking-tight">
            {t("heading")}
          </h2>
          <p className="text-text-muted text-sm sm:text-base max-w-xl mx-auto font-normal leading-relaxed">
            {t("subheading")}
          </p>
        </motion.div>

        {/* Plan Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 sm:gap-6 max-w-7xl mx-auto items-stretch">
          {tiers.map((tier, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className={`relative rounded-2xl p-7 border backdrop-blur-2xl flex flex-col justify-between transition-all duration-300 group overflow-hidden shadow-sm ${
                tier.highlight
                  ? "bg-surface-card border-blue-500/60 ring-1 ring-blue-500/40 hover:border-blue-400"
                  : "bg-surface-card border-border hover:border-primary/40 hover:bg-surface"
              }`}
            >
              {/* Top Accent Line */}
              <div
                className={`absolute top-0 inset-x-0 h-1 transition-opacity ${
                  tier.highlight
                    ? "bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-500 opacity-100"
                    : "bg-gradient-to-r from-slate-500 to-slate-700 opacity-0 group-hover:opacity-100"
                }`}
              />

              {/* Popular Badge */}
              {tier.highlight && (
                <div className="absolute top-3 right-3 bg-gradient-to-r from-blue-600 to-cyan-500 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full shadow-sm">
                  {isAr ? "الأكثر اختيارًا" : "Most Popular"}
                </div>
              )}

              <div>
                <div className="mb-6 pt-2">
                  <h3 className="text-text-primary font-extrabold text-xl mb-2">
                    {tier.name}
                  </h3>
                  <div className="flex items-baseline gap-1 mt-4">
                    <span className="text-3xl sm:text-4xl font-black tracking-tight text-text-primary">
                      {tier.price}
                    </span>
                    {tier.period && (
                      <span className="text-text-muted text-xs font-bold uppercase tracking-wider">
                        {tier.period}
                      </span>
                    )}
                  </div>
                </div>

                <div className="h-px bg-border w-full mb-6" />

                <ul className="space-y-3.5 mb-8 text-xs sm:text-sm text-text-primary">
                  {tier.features.map((feature, fi) => (
                    <li key={fi} className="flex items-start gap-3">
                      <div className="w-5 h-5 rounded-md bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0 mt-0.5 text-blue-400">
                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="font-medium leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={`https://wa.me/${t("whatsapp")}?text=${encodeURIComponent(
                  t("whatsappMsg").replace("%s", tier.name)
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 shadow-sm ${
                  tier.highlight
                    ? "bg-emerald-600 hover:bg-emerald-500 text-white"
                    : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-600 hover:text-emerald-500 hover:bg-emerald-500/15 hover:border-emerald-500/40"
                }`}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                {isAr ? "ابدأ الآن" : "Get Started"}
              </a>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
