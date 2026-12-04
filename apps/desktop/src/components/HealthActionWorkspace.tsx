import { useCallback, useEffect, useMemo, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useTranslation } from "react-i18next";
import { actionForSubsystem, type SafeActionDefinition } from "../safeActions";

type HealthLevel = "Healthy" | "Attention" | "Degraded";
type Subsystem = "Storage" | "Processes" | "Network" | "Services";
type Snapshot = {
  health: HealthLevel;
  storage_anomalies: number;
  process_anomalies: number;
  network_anomalies: number;
  service_anomalies: number;
  total_anomalies: number;
};
type ActionResult = {
  action: string;
  status: string;
  message: string;
  reversible: boolean;
  privilege: string;
  verification_status: string;
  verification_message: string;
};
type RemediationSuggestion = {
  action: string;
  reason: string;
  suggested_action: string;
  requires_confirmation: boolean;
};

const subsystems: Array<[Subsystem, keyof Omit<Snapshot, "health" | "total_anomalies">]> = [
  ["Storage", "storage_anomalies"],
  ["Processes", "process_anomalies"],
  ["Network", "network_anomalies"],
  ["Services", "service_anomalies"],
];


const label = (value: string) =>
  value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

export function HealthActionWorkspace() {
  const { t } = useTranslation("actions");

  const actionStatusLabel = (status: string) =>
    t(`statuses.action.${status}`, { defaultValue: status });

  const verificationStatusLabel = (status: string) =>
    status
      ? t(`statuses.verification.${status}`, { defaultValue: status })
      : t("verification.pending");
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [selected, setSelected] = useState<Subsystem>("Storage");
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [remediation, setRemediation] = useState<RemediationSuggestion[]>([]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await invoke<Snapshot>("system_intelligence", { storageRoot: "/" });
      setSnapshot(next);
      const active = subsystems.filter(([, key]) => next[key] > 0);
      if (active.length && !active.some(([name]) => name === selected)) setSelected(active[0][0]);
      if (!active.length) setSelected("Storage");
      setConfirmed(false);
      setResult(null);
      setRemediation([]);
    } catch (err) {
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }, [selected]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const activeSubsystems = useMemo(
    () => snapshot ? subsystems.filter(([, key]) => snapshot[key] > 0) : [],
    [snapshot],
  );

  const dominant = useMemo(() => {
    if (!snapshot) return null;
    return [...subsystems].sort((a, b) => snapshot[b[1]] - snapshot[a[1]])[0][0];
  }, [snapshot]);

  const action: SafeActionDefinition = actionForSubsystem(selected);
  const noActionNeeded = snapshot?.total_anomalies === 0;

  const runAction = async () => {
    if (!confirmed || noActionNeeded) return;
    setRunning(true);
    setError(null);
    setResult(null);
    setRemediation([]);
    try {
      const next = await invoke<ActionResult>("safe_system_action", {
  action: action.id,
  confirmed,
});
      setResult(next);
      setConfirmed(false);
      const suggestions = await invoke<RemediationSuggestion[]>("action_remediation_suggestions", {
        action: next.action,
        status: next.status,
        verificationStatus: next.verification_status,
      });
      setRemediation(suggestions);
      const refreshed = await invoke<Snapshot>("system_intelligence", { storageRoot: "/" });
      setSnapshot(refreshed);
    } catch (err) {
      setError(String(err));
    } finally {
      setRunning(false);
    }
  };

  return (
    <section className="health-workspace">
      <div className="health-workspace__intro">
        <div>
          <span className="label">{t("workspace.eyebrow")}</span>
          <h2>{t("workspace.title")}</h2>
          <p>
            {t("workspace.description")}{" "}
            {t("workspace.nothingAutomatic")}
          </p>
        </div>
        <button className="secondary" onClick={() => void refresh()} disabled={loading || running}>
          {loading ? t("workspace.refreshing") : t("workspace.refresh")}
        </button>
      </div>

      {error && <div className="error">{t("errors.workflow", { error })}</div>}

      {snapshot && (
        <>
          <div className="health-workspace__status">
            <div>
              <span className="label">{t("workspace.currentState")}</span>
              <strong className={`system-health__status system-health__status--${snapshot.health.toLowerCase()}`}>
                {t(`healthStatus.${snapshot.health.toLowerCase()}`)}
              </strong>
            </div>
            <div>
              <strong>{snapshot.total_anomalies}</strong>
              <span>{t("workspace.currentSignals")}</span>
            </div>
            <div>
              <strong>{dominant ? t(`subsystems.${dominant.toLowerCase()}`) : t("workspace.none")}</strong>
              <span>{t("workspace.dominantSubsystem")}</span>
            </div>
          </div>

          {noActionNeeded ? (
            <div className="health-workspace__safe card">
              <span className="label">{t("safeState.label")}</span>
              <strong>{t("safeState.title")}</strong>
              <span>{t("safeState.description")}</span>
            </div>
          ) : (
            <>
              <div className="health-workspace__signals">
                {activeSubsystems.map(([name, key]) => (
                  <button
                    key={name}
                    className={`health-workspace__signal ${selected === name ? "active" : ""}`}
                    onClick={() => { setSelected(name); setConfirmed(false); setResult(null); setRemediation([]); }}
                  >
                    <span>{t(`subsystems.${name.toLowerCase()}`)}</span>
                    <strong>{snapshot[key]}</strong>
                    <small>{t("workspace.activeSignals")}</small>
                  </button>
                ))}
              </div>

              <div className="health-workspace__flow">
                <article className="health-workspace__panel">
                  <span className="label">1 · {t("steps.understand")}</span>
                  <h3>{t("preview.needsReview", { subsystem: t(`subsystems.${selected.toLowerCase()}`) })}</h3>
                  <p>{t(`subsystems.descriptions.${selected.toLowerCase()}`)}</p>
                  <span className="muted">{t("preview.readOnly")}</span>
                </article>

                <article className="health-workspace__panel">
                  <span className="label">2 · {t("steps.preview")}</span>
                  <h3>{t(`actionLabels.${action.id}`)}</h3>
                  <div className="health-workspace__facts">
                    <span>{t("preview.changesState")} <strong>{action.changesSystemState ? t("preview.yes") : t("preview.no")}</strong></span>
                    <span>{t("preview.reversible")} <strong>{action.reversible ? t("preview.yes") : t("preview.no")}</strong></span>
                    <span>{t("preview.privilege")} <strong>{t(`privileges.${action.privilege.toLowerCase()}`)}</strong></span>
                  </div>
                  <p>{t("preview.description")}</p>
                </article>
              </div>

              <article className="health-workspace__confirm">
                <div>
                  <span className="label">3 · {t("steps.confirm")}</span>
                  <h3>{t("confirmation.title")}</h3>
                  <p>{t("confirmation.description")}</p>
                </div>
                <label className="health-workspace__checkbox">
                  <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} disabled={running} />
                  <span>{t("confirmation.acknowledgement")}</span>
                </label>
                <button className="primary" onClick={() => void runAction()} disabled={!confirmed || running}>
                  {running ? t("confirmation.running") : t("confirmation.run", { action: t(`actionLabels.${action.id}`) })}
                </button>
              </article>
            </>
          )}

          {result && (
            <>
              <article className="health-workspace__result">
                <span className="label">4 · {t("steps.verify")}</span>
                <h3>{t("verification.actionStatus", { status: actionStatusLabel(result.status) })}</h3>
                <p>{result.message}</p>
                <div className="health-workspace__facts">
                  <span>{t("verification.verification")} <strong>{verificationStatusLabel(result.verification_status)}</strong></span>
                  <span>{t("verification.details")} <strong>{result.verification_message || t("verification.noDetails")}</strong></span>
                </div>
                <span className="muted">{t("verification.auditRecorded")}</span>
              </article>

              {remediation.map((suggestion) => (
                <article className="health-workspace__result health-workspace__remediation" key={`${suggestion.action}-${suggestion.suggested_action}`}>
                  <span className="label">5 · {t("steps.nextStep")}</span>
                  <h3>
  {t("remediation.recommended", {
    action: t(`actionLabels.${suggestion.suggested_action}`, {
      defaultValue: label(suggestion.suggested_action),
    }),
  })}
</h3>
                  <p>{suggestion.reason}</p>
                  <span className="muted">
                    {suggestion.requires_confirmation ? t("remediation.confirmationRequired") : t("remediation.confirmationNotRequired")}
                  </span>
                </article>
              ))}
            </>
          )}
        </>
      )}
    </section>
  );
}
