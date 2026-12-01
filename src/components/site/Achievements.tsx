"use client";

import { Award, CircleDashed, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { LOCALE_META } from "@/i18n/config";
import { useI18n } from "@/i18n/client";
import { ACHIEVEMENTS, CATALOGUE_URL } from "@/lib/achievements";
import type { Achievement, AchievementCatalogue } from "@/lib/achievements-engine";
import { loadCatalogue, syncAchievements, useAchievements } from "@/lib/achievements-store";
import { isEnabled, PROGRESS_EVENT } from "@/lib/progress";

/* The same components as @lumenary/core/achievements (AchievementList, AchievementNotice), for Lumenary Scientia's own i18n. */

const MAX_TITLES = 3;

/**
 * The achievements, unlocked and not yet, grouped as the site lists them, with "X of Y unlocked" and the
 * progress towards each. Shown only while progress is switched on. Titles and descriptions are the
 * messages `achievements.titles.<id>` and `achievements.descriptions.<id>`; group headings are
 * `achievements.groups.<group>`.
 */
export function AchievementList({ catalogue, defs = ACHIEVEMENTS }: { catalogue: AchievementCatalogue; defs?: readonly Achievement[] }) {
  const { t, n, locale } = useI18n();
  const uid = useId();
  const { enabled, achievements, unlocked, total } = useAchievements(defs, catalogue);
  const date = new Intl.DateTimeFormat(LOCALE_META[locale].intl, { dateStyle: "medium" });
  const groups = [...new Set(defs.map((d) => d.group))];

  return (
    <section aria-labelledby={`${uid}-title`} className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id={`${uid}-title`} className="text-2xl font-semibold text-ink">
          {t("achievements.title")}
        </h2>
        {enabled && <p className="text-sm font-semibold text-ink-2">{t("achievements.count", { unlocked: n(unlocked), total: n(total) })}</p>}
      </div>
      <p className="max-w-2xl text-sm leading-relaxed text-ink-2">{enabled ? t("achievements.lead") : t("achievements.off")}</p>
      {enabled &&
        groups.map((g) => (
          <div key={g}>
            <h3 className="eyebrow mb-3">{t(`achievements.groups.${g}`)}</h3>
            <ul className="grid gap-3 sm:grid-cols-2">
              {achievements
                .filter((a) => a.group === g)
                .map((a) => (
                  <li key={a.id} className={`card flex gap-3 p-4 ${a.unlocked ? "border-good/40" : ""}`}>
                    {a.unlocked ? (
                      <Award size={22} className="mt-0.5 shrink-0 text-good" aria-hidden="true" />
                    ) : (
                      <CircleDashed size={22} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-ink">{t(`achievements.titles.${a.id}`)}</p>
                      <p className="mt-0.5 text-sm leading-snug text-ink-2">{t(`achievements.descriptions.${a.id}`)}</p>
                      {a.unlocked ? (
                        <p className="mt-2 text-xs font-semibold text-good">{a.unlockedAt ? t("achievements.unlockedOn", { date: date.format(new Date(a.unlockedAt)) }) : t("achievements.unlocked")}</p>
                      ) : (
                        <div className="mt-2">
                          <p className="flex flex-wrap justify-between gap-x-3 text-xs text-muted">
                            <span>{t("achievements.locked")}</span>
                            <span>{t("achievements.progress", { have: n(a.have), need: n(a.need) })}</span>
                          </p>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-paper-2" aria-hidden="true">
                            <div className="h-full rounded-full bg-gold" style={{ width: `${Math.round((100 * a.have) / a.need)}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        ))}
    </section>
  );
}

/**
 * A small, polite notice when the learner unlocks an achievement on this page. It is silent (a status
 * message, no sound, no motion), stays until dismissed, and never appears while progress is off.
 * It is in the layout, inside the I18nProvider, with the `achievements.notice` and `achievements.titles`
 * messages; `href` is the progress page.
 */
export function AchievementNotice({ href, catalogue = CATALOGUE_URL, defs = ACHIEVEMENTS }: { href: string; catalogue?: string; defs?: readonly Achievement[] }) {
  const { t, n } = useI18n();
  const [shown, setShown] = useState<string[]>([]);
  const dismiss = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let alive = true;
    const run = async () => {
      if (!isEnabled()) {
        setShown([]);
        return;
      }
      const c = await loadCatalogue(catalogue);
      if (!alive || !c) return;
      const added = syncAchievements(defs, c);
      if (added.length > 0) setShown((prev) => [...prev, ...added.filter((id) => !prev.includes(id))]);
    };
    void run();
    const onProgress = () => void run();
    window.addEventListener(PROGRESS_EVENT, onProgress);
    return () => {
      alive = false;
      window.removeEventListener(PROGRESS_EVENT, onProgress);
    };
  }, [defs, catalogue]);

  const close = () => {
    const hadFocus = dismiss.current !== null && document.activeElement === dismiss.current;
    setShown([]);
    if (hadFocus) document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <div role="status" aria-live="polite" aria-atomic="true" className="no-print pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-end sm:inset-x-6">
      {shown.length > 0 && (
        <div className="card pointer-events-auto flex w-full max-w-sm gap-3 p-4 shadow-[var(--shadow-lg)]">
          <Award size={22} className="mt-0.5 shrink-0 text-good" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide text-good">{shown.length === 1 ? t("achievements.notice.one") : t("achievements.notice.many", { n: n(shown.length) })}</p>
            <ul className="mt-1 space-y-0.5">
              {shown.slice(0, MAX_TITLES).map((id) => (
                <li key={id} className="font-semibold text-ink">
                  {t(`achievements.titles.${id}`)}
                </li>
              ))}
            </ul>
            {shown.length > MAX_TITLES && <p className="text-sm text-ink-2">{t("achievements.notice.more", { n: n(shown.length - MAX_TITLES) })}</p>}
            <a href={href} className="link mt-2 inline-block text-sm">
              {t("achievements.notice.see")}
            </a>
          </div>
          <button
            ref={dismiss}
            type="button"
            onClick={close}
            aria-label={t("achievements.notice.dismiss")}
            title={t("achievements.notice.dismiss")}
            className="-me-1 -mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-paper-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
