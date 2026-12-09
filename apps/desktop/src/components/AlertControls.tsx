import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { invoke } from "@tauri-apps/api/core";
import {
  ALERT_CATEGORIES,
  type AlertCategory,
  type AlertPreference,
  readAlertPreferences,
  restoreExpiredSnoozes,
  writeAlertPreferences,
} from "../alerts";

type HealthLevel = "Healthy" | "Warning" | "Critical";
type SignalKind = "Cpu" | "Memory" | "Swap" | "Storage" | "Network";
type HealthSignal = { kind: SignalKind; level: HealthLevel; value: number; message: string };
type HealthSnapshot = { overall: HealthLevel; signals: HealthSignal[] };
type AlertDecision = "Notify" | "Suppressed";

const SNOOZE_DAYS = [7, 14, 30] as const;

async function decisionForSignal(signal: HealthSignal, preference: AlertPreference): Promise<AlertDecision | null> {
  return invoke<AlertDecision | null>("alert_decision_for_signal", {
    kind: signal.kind,
    level: signal.level,
    value: signal.value,
    state: preference.state === "Snoozed" ? { Snoozed: { until_ms: preference.snoozedUntil ?? 0 } } : preference.state,
    nowMs: Date.now(),
  });
}

export function AlertControls() {
  const { t } = useTranslation("alerts");

  const [preferences, setPreferences] = useState<AlertPreference[]>(() => restoreExpiredSnoozes(readAlertPreferences()));
  const [health, setHealth] = useState<HealthSnapshot | null>(null);
  const [decisions, setDecisions] = useState<Partial<Record<AlertCategory, AlertDecision>>>({});

  useEffect(() => { writeAlertPreferences(preferences); }, [preferences]);

  useEffect(() => {
    let cancelled = false;
    void invoke<HealthSnapshot>("health_status")
      .then((result) => { if (!cancelled) setHealth(result); })
      .catch(() => { if (!cancelled) setHealth(null); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!health) { setDecisions({}); return; }
    let cancelled = false;
    void Promise.all(health.signals.map(async (signal) => {
      const preference = preferences.find((item) => item.category === signal.kind);
      if (!preference) return null;
      const decision = await decisionForSignal(signal, preference);
      return [signal.kind, decision] as const;
    }))
      .then((results) => {
        if (cancelled) return;
        const next: Partial<Record<AlertCategory, AlertDecision>> = {};
        for (const result of results) {
          if (result) {
            const [category, decision] = result;
            if (decision !== null) next[category] = decision;
          }
        }
        setDecisions(next);
      })
      .catch(() => { if (!cancelled) setDecisions({}); });
    return () => { cancelled = true; };
  }, [health, preferences]);

  function updatePreference(category: AlertCategory, update: Partial<AlertPreference>) {
    setPreferences((current) => current.map((preference) => preference.category === category ? { ...preference, ...update } : preference));
  }

  function snooze(category: AlertCategory, days: number) {
    updatePreference(category, { state: "Snoozed", snoozedUntil: Date.now() + days * 24 * 60 * 60 * 1000 });
  }

  function dismiss(category: AlertCategory) {
    updatePreference(category, { state: "Dismissed", snoozedUntil: null });
  }

  function restore(category: AlertCategory) {
    updatePreference(category, { state: "Active", snoozedUntil: null });
  }

  function preferenceLabel(preference: AlertPreference): string {
    if (preference.state === "Snoozed" && preference.snoozedUntil !== null) {
      return t("preferences.snoozedUntil", {
        date: new Date(preference.snoozedUntil).toLocaleDateString(),
      });
    }
    if (preference.state === "Dismissed") return t("preferences.dismissed");
    return t("preferences.active");
  }

  return (
    <section className="card alert-controls" aria-labelledby="alert-controls-title">
      <div>
        <p className="label">{t("header.eyebrow")}</p>
        <h2 id="alert-controls-title">{t("header.title")}</h2>
        <p>{t("header.description")}</p>
      </div>
      <div className="alert-controls__list">
        {ALERT_CATEGORIES.map((category) => {
          const preference = preferences.find((item) => item.category === category);
          if (!preference) return null;
          return (
            <article className="alert-controls__item" key={category}>
              <div>
                <strong>{t(`categories.${category}`)}</strong>
                <span>{preferenceLabel(preference)}</span>
                {decisions[category] && (
                  <small>
                    {decisions[category] === "Notify"
                      ? t("decisions.notificationEnabled")
                      : t("decisions.suppressed")}
                  </small>
                )}
              </div>
              <div className="alert-controls__actions">
                {preference.state === "Active" && (
                  <>
                    {SNOOZE_DAYS.map((days) => (
                      <button className="secondary" key={days} onClick={() => snooze(category, days)}>
                        {t("actions.snooze", { days })}
                      </button>
                    ))}
                    <button className="secondary" onClick={() => dismiss(category)}>
                      {t("actions.disable")}
                    </button>
                  </>
                )}
                {preference.state !== "Active" && (
                  <button className="secondary" onClick={() => restore(category)}>
                    {t("actions.restore")}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <small>{t("safety.criticalAlwaysReported")}</small>
    </section>
  );
}
