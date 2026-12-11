"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { reportEvent } from "../../lib/events";
import { fill, type UiStrings } from "../../lib/ui-strings";

type Status = "taken" | "skipped";

type Med = { id: string; name: string; dose: string; times: string[] };

type LogEntry = {
  id: string;
  medId: string;
  name: string;
  dose: string;
  time: string;
  status: Status;
  day: string;
  at: string;
};

type Store = { meds: Med[]; logs: LogEntry[] };

const STORAGE_KEY = "med-schedule.v1";
const MAX_MEDS = 6;
const MAX_TIMES = 8;

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function clock(d: Date): string {
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

// True once per browser session: sessionStorage flags the event so a reload or
// a later dose in the same visit does not report it again. Blocked storage only
// means the event may fire once per page load instead; telemetry never blocks.
function sessionOnce(key: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.sessionStorage.getItem(key) === "1") return false;
    window.sessionStorage.setItem(key, "1");
    return true;
  } catch {
    return true;
  }
}

function isValidTime(value: string): boolean {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function minutesOf(time: string): number {
  const [h, m] = time.split(":").map((part) => Number(part));
  return h * 60 + m;
}

function shortDate(day: string): string {
  const [, m, d] = day.split("-");
  return `${Number(m)}月${Number(d)}日`;
}

function lastDays(count: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    out.push(dayKey(d));
  }
  return out;
}

function buildIcs(meds: Med[]): string {
  const stamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const start = new Date();
  const datePart = `${start.getFullYear()}${pad(start.getMonth() + 1)}${pad(start.getDate())}`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//吃药提醒//med-schedule//ZH",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  for (const med of meds) {
    for (const time of med.times) {
      const [h, m] = time.split(":");
      lines.push(
        "BEGIN:VEVENT",
        `UID:${med.id}-${h}${m}@chiyaotixing`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${datePart}T${h}${m}00`,
        "DURATION:PT15M",
        "RRULE:FREQ=DAILY",
        `SUMMARY:吃药：${med.name}${med.dose ? `（${med.dose}）` : ""}`,
        `DESCRIPTION:由吃药提醒生成。吃完记得在网页上点「已吃」。`,
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `DESCRIPTION:该吃药了：${med.name}`,
        "TRIGGER:PT0M",
        "END:VALARM",
        "END:VEVENT",
      );
    }
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function MedScheduleTool({ strings, heading, hint }: { strings: UiStrings; heading: string; hint?: string }) {
  const [store, setStore] = useState<Store>({ meds: [], logs: [] });
  const [hydrated, setHydrated] = useState(false);
  // The form starts empty: the visitor's own medicine, or the one example the
  // "试一个例子" line below the form fills in. Nothing is computed before the press.
  const [name, setName] = useState("");
  const [dose, setDose] = useState("");
  const [times, setTimes] = useState<string[]>(["", ""]);
  const [error, setError] = useState("");
  // True while the free tier refuses a new medicine, so the upgrade card beside
  // the message stays until the visitor changes what they are doing.
  const [limitHit, setLimitHit] = useState(false);
  const [note, setNote] = useState("");
  const [alertDose, setAlertDose] = useState<{ name: string; dose: string; time: string } | null>(null);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [report, setReport] = useState<{ day: string; rows: { name: string; taken: number; skipped: number; total: number }[]; taken: number; skipped: number; total: number } | null>(null);
  const [nameHint, setNameHint] = useState(false);
  const jobStart = useRef(0);
  const jobDone = useRef(true);
  const jobDoses = useRef(0);
  // How the visitor's first medicine got into the form: the example button or
  // their own typing. Reported with task_start.
  const exampleUsed = useRef(false);

  function deviceClass(): string {
    if (typeof window === "undefined") return "unknown";
    return window.matchMedia("(max-width: 768px)").matches ? "mobile" : "desktop";
  }

  const reportJob = (fmt: string) => {
    if (jobDone.current) return;
    jobDone.current = true;
    reportEvent("tool_job", {
      outcome: "success",
      reason: "",
      lane: "local",
      ms: jobStart.current ? Date.now() - jobStart.current : 0,
      dur_s: jobDoses.current,
      fmt,
    });
    // A completed result (first check-off or ICS/report export) once per session.
    if (sessionOnce("shipsite:tool_result")) {
      reportEvent("tool_result", { tool: "med-schedule", lane: "local", fmt });
    }
  };
  const nameRef = useRef<HTMLInputElement | null>(null);
  const reminded = useRef<Set<string>>(new Set());
  const today = dayKey(new Date());

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Store>;
        if (Array.isArray(parsed.meds) && Array.isArray(parsed.logs)) {
          setStore({ meds: parsed.meds, logs: parsed.logs });
        }
      }
    } catch {
      /* a blocked storage is not an error the visitor must fix */
    }
    setHydrated(true);
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    } else {
      setPermission("unsupported");
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      /* storage full or blocked: the tool keeps working in memory */
    }
  }, [store, hydrated]);

  const doses = useMemo(() => {
    return store.meds
      .flatMap((med) => med.times.map((time) => ({ med, time })))
      .sort((a, b) => minutesOf(a.time) - minutesOf(b.time));
  }, [store.meds]);

  const todayLogs = useMemo(() => store.logs.filter((log) => log.day === today), [store.logs, today]);
  const statusOf = useCallback(
    (medId: string, time: string): LogEntry | undefined =>
      todayLogs.find((log) => log.medId === medId && log.time === time),
    [todayLogs],
  );
  const doneCount = todayLogs.length;

  useEffect(() => {
    const tick = () => {
      const now = clock(new Date());
      for (const item of doses) {
        if (item.time !== now || statusOf(item.med.id, item.time)) continue;
        const key = `${today}|${item.med.id}|${item.time}`;
        if (reminded.current.has(key)) continue;
        reminded.current.add(key);
        setAlertDose({ name: item.med.name, dose: item.med.dose, time: item.time });
        if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
          try {
            new Notification(strings["tool.reminderNow"].replace("{name}", item.med.name).replace("{dose}", item.med.dose || "按时服用"), {
              body: fill(strings["tool.reminderNow"], { name: item.med.name, dose: item.med.dose || item.time }),
              tag: key,
            });
          } catch {
            /* the in-page reminder still shows */
          }
        }
      }
    };
    const timer = window.setInterval(tick, 20000);
    tick();
    return () => window.clearInterval(timer);
  }, [doses, statusOf, today, strings]);

  const addTime = () => {
    setError("");
    setLimitHit(false);
    if (times.length >= MAX_TIMES) {
      setError(strings["tool.errorTooMany"]);
      return;
    }
    setTimes((current) => [...current, ""]);
  };

  const submit = () => {
    setNote("");
    const cleanName = name.trim();
    if (!cleanName) {
      setNameHint(true);
      setError(strings["tool.errorName"]);
      reportEvent("task_error", { reason: "empty_name" });
      nameRef.current?.focus();
      return;
    }
    if (store.meds.length >= MAX_MEDS) {
      setError(strings["tool.errorMeds"]);
      setLimitHit(true);
      reportEvent("task_error", { reason: "med_limit" });
      // paywall_shown is fired by the selling funnel (lib/shipsite-funnel.js) when the upgrade
      // card below (data-shipsite-paywall, moment "limit") actually appears — firing it here too
      // would double-count every display, and the funnel's report carries moment + ref.
      return;
    }
    const picked = times.map((t) => t.trim()).filter(Boolean);
    if (!picked.length) {
      setError(strings["tool.errorTime"]);
      return;
    }
    if (picked.some((t) => !isValidTime(t))) {
      setError(strings["tool.errorTime"]);
      return;
    }
    const unique = Array.from(new Set(picked)).sort((a, b) => minutesOf(a) - minutesOf(b));
    const cleanDose = dose.trim();
    // First real use of the tool, once per session: a medicine passed validation.
    if (sessionOnce("shipsite:tool_use")) {
      reportEvent("tool_use", { tool: "med-schedule", lane: "local" });
    }
    // Every schedule that passes validation is one started task.
    const exists = store.meds.some((item) => item.name === cleanName && item.dose === cleanDose);
    reportEvent("task_start", {
      entry_mode: exampleUsed.current ? "example" : "custom",
      med_count: store.meds.length + (exists ? 0 : 1),
      device_class: deviceClass(),
    });
    setStore((current) => {
      // The same medicine added again (a second daily time, say) joins the row the
      // visitor already has instead of standing twice in today's list.
      const same = current.meds.find((item) => item.name === cleanName && item.dose === cleanDose);
      if (same) {
        const merged = Array.from(new Set([...same.times, ...unique])).sort(
          (a, b) => minutesOf(a) - minutesOf(b),
        );
        return {
          ...current,
          meds: current.meds.map((item) => (item.id === same.id ? { ...item, times: merged } : item)),
        };
      }
      return {
        ...current,
        meds: [...current.meds, { id: uid("med"), name: cleanName, dose: cleanDose, times: unique }],
      };
    });
    setError("");
    setLimitHit(false);
    // The name and dose stay so the next daily time is one field away; the times clear.
    setTimes(["", ""]);
    setNote(strings["tool.saved"]);
    setNameHint(false);
    jobStart.current = Date.now();
    jobDoses.current = unique.length;
    jobDone.current = false;
  };

  const mark = (med: Med, time: string, status: Status) => {
    reportJob("none");
    setAlertDose(null);
    setStore((current) => ({
      ...current,
      logs: [
        ...current.logs.filter((log) => !(log.day === today && log.medId === med.id && log.time === time)),
        {
          id: uid("log"),
          medId: med.id,
          name: med.name,
          dose: med.dose,
          time,
          status,
          day: today,
          at: new Date().toISOString(),
        },
      ],
    }));
  };

  const undo = (med: Med, time: string) => {
    setStore((current) => ({
      ...current,
      logs: current.logs.filter((log) => !(log.day === today && log.medId === med.id && log.time === time)),
    }));
  };

  const removeMed = (med: Med) => {
    setStore((current) => ({
      meds: current.meds.filter((item) => item.id !== med.id),
      logs: current.logs.filter((log) => log.medId !== med.id),
    }));
  };

  const requestPermission = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
    } catch {
      setPermission("unsupported");
    }
  };

  const fillExample = () => {
    exampleUsed.current = true;
    setName("二甲双胍");
    setDose("500 mg，1 片");
    setTimes(["08:00", "20:00"]);
    setError("");
    setLimitHit(false);
    setNameHint(false);
    setNote(strings["tool.exampleFilled"]);
  };

  const exportIcs = () => {
    reportJob("ics");
    if (!store.meds.length) {
      setNote(strings["tool.icsEmpty"]);
      return;
    }
    // The download itself, one event per generated file.
    reportEvent("export", { format: "ics", scope: "today" });
    const blob = new Blob(["\uFEFF" + buildIcs(store.meds)], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${today}-用药时间表.ics`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    setNote(strings["tool.icsDone"]);
  };

  const printReport = () => {
    const days = lastDays(7);
    const rows = store.meds.map((med) => {
      const logs = store.logs.filter((log) => log.medId === med.id && days.includes(log.day));
      return {
        name: med.name,
        taken: logs.filter((log) => log.status === "taken").length,
        skipped: logs.filter((log) => log.status === "skipped").length,
        total: med.times.length * days.length,
      };
    });
    const taken = rows.reduce((sum, row) => sum + row.taken, 0);
    const skipped = rows.reduce((sum, row) => sum + row.skipped, 0);
    const total = rows.reduce((sum, row) => sum + row.total, 0);
    if (taken + skipped === 0) {
      setNote(strings["tool.reportNothing"]);
      return;
    }
    setReport({ day: `${shortDate(days[0])} 至 ${shortDate(days[days.length - 1])}`, rows, taken, skipped, total });
    reportEvent("export", { format: "print", scope: "history" });
    setNote(strings["tool.reportPrinted"]);
    window.setTimeout(() => window.print(), 120);
  };

  

  const ready = name.trim().length > 0;

  return (
    <>
    <section className="tool-card" id="med-schedule-tool" data-tool="med-schedule" data-capability="med-schedule" data-operation="tool-spec" data-state={store.meds.length ? "success" : error ? "error" : "idle"} aria-labelledby="tool-title">
      <div className="tool-head">
        <h2 className="tool-title" id="tool-title">{strings["tool.formTitle"]}</h2>
        <span className="plan-badge" data-shipsite-plan="free">{strings["tool.planBadgeFree"]}</span>
      </div>
      <p className="tool-example-row">
        <button type="button" className="qlink tool-example" data-shipsite-example onClick={fillExample}>
          {strings["tool.exampleBtn"]}
        </button>
        <span className="tool-example-credit" data-shipsite-example-credit>{strings["tool.exampleCredit"]}</span>
      </p>

      <form
        className="med-form"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        {error ? <p className="form-error" role="alert" data-tool-error>{error}</p> : null}

        {limitHit ? (
          <aside className="tool-upgrade" data-upgrade data-tool-upgrade data-shipsite-paywall data-shipsite-moment="limit" aria-labelledby="tool-upgrade-title">
            <div className="tool-upgrade-head">
              <p className="tool-upgrade-title" id="tool-upgrade-title">{strings["tool.upgradeTitle"]}</p>
              <p className="tool-upgrade-price">
                <span className="tool-upgrade-big">$1.99</span>
                <span className="tool-upgrade-unit">{strings["tool.upgradeUnit"]}</span>
                <s className="tool-upgrade-strike">$3.99</s>
              </p>
              <a className="tool-upgrade-link" href="/pricing/" data-upgrade-link data-shipsite-cta data-shipsite-moment="limit">{strings["tool.upgradeCta"]}</a>
            </div>
            <p className="tool-upgrade-sub">{strings["tool.upgradeThen"]}；{strings["tool.upgradeAnnual"]}</p>
            <p className="tool-upgrade-note">{strings["tool.upgradeNote"]}</p>
          </aside>
        ) : null}
        {nameHint && !ready ? (
          <p className="field-hint" data-field-hint id="med-name-hint">{strings["tool.nameHint"]}</p>
        ) : null}
        <div className="row-2">
          <div className="field">
            <label htmlFor="med-name">{strings["tool.name"]}</label>
            <input
              id="med-name"
              ref={nameRef}
              name="med-name"
              data-tool-input="med-name"
              type="text"
              value={name}
              placeholder={strings["tool.namePlaceholder"]}
              maxLength={60}
              autoComplete="off"
              onChange={(event) => { setName(event.target.value); setError(""); setLimitHit(false); }}
            />
          </div>
          <div className="field">
            <label htmlFor="dose">{strings["tool.dose"]}</label>
            <input
              id="dose"
              name="dose"
              data-tool-input="dose"
              type="text"
              value={dose}
              placeholder={strings["tool.dosePlaceholder"]}
              autoComplete="off"
              onChange={(event) => setDose(event.target.value)}
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="dose-time">{strings["tool.time"]}</label>
          <input
            id="dose-time"
            name="dose-time"
            data-tool-input="dose-time"
            type="text"
            inputMode="numeric"
            value={times[0] ?? ""}
            placeholder={strings["tool.timePlaceholder"]}
            onChange={(event) => setTimes((current) => current.map((t, i) => (i === 0 ? event.target.value : t)))}
          />
        </div>
        {times.slice(1).map((value, index) => (
          <div className="field time-extra" key={index}>
            <label htmlFor={`dose-time-${index + 2}`}>
              {index === 0 ? strings["tool.time2"] : fill(strings["tool.timeField"], { n: index + 2 })}
            </label>
            <input
              id={`dose-time-${index + 2}`}
              name={index === 0 ? "dose_time" : `dose_time_${index + 2}`}
              type="text"
              inputMode="numeric"
              value={value}
              placeholder={strings["tool.timePlaceholder"]}
              onChange={(event) =>
                setTimes((current) => current.map((t, i) => (i === index + 1 ? event.target.value : t)))
              }
            />
          </div>
        ))}
        <button type="button" className="qlink time-add" onClick={addTime}>{strings["tool.addTime"]}</button>
        <button
          type="submit"
          className="btn btn-primary btn-run"
          data-primary
          data-jtbd-action
          data-ready={ready ? "true" : "false"}
          onClick={(event) => {
            if (!ready) {
              event.preventDefault();
              setError(strings["tool.errorName"]);
              nameRef.current?.focus();
            }
          }}
        >
          {ready ? strings["tool.primary"] : strings["tool.primaryNotReady"]}
        </button>
      </form>


      <p className="reminder" data-reminder-line>
        {alertDose ? (
          <>
            <span className="reminder-now">{fill(strings["tool.reminderNow"], { name: alertDose.name, dose: alertDose.dose || alertDose.time })}</span>
            <button type="button" className="qlink" onClick={() => setAlertDose(null)}>{strings["tool.reminderDismiss"]}</button>
          </>
        ) : (
          <span>
            {permission === "granted"
              ? strings["tool.reminderAllowed"]
              : permission === "denied"
                ? strings["tool.reminderDenied"]
                : permission === "unsupported"
                  ? strings["tool.reminderUnsupported"]
                  : strings["tool.reminderDefault"]}
            {permission === "default" && doses.length > 0 ? (
              <button type="button" className="qlink reminder-allow" onClick={requestPermission}>{strings["tool.reminderAllow"]}</button>
            ) : null}
          </span>
        )}
      </p>

      {doses.length > 0 ? (
      <div className="tray" data-tool-output>
        <p className="today" data-today-count>{fill(strings["tool.today"], { done: doneCount, total: doses.length })}</p>
        {(
          <ul className="dose-grid" data-dose-grid>
            {doses.map(({ med, time }) => {
              const log = statusOf(med.id, time);
              const state = log ? log.status : "open";
              return (
                <li className="dose" data-dose data-state={state} key={`${med.id}-${time}`}>
                  <span className="dose-time">{time}</span>
                  <span className="dose-body">
                    <span className="dose-name">{med.name}</span>
                    <span className="dose-amount">{med.dose || strings["tool.dose"]}</span>
                  </span>
                  <span className="dose-actions">
                    {log ? (
                      <>
                        <span className={log.status === "taken" ? "chip chip-taken" : "chip chip-skipped"}>
                          {log.status === "taken" ? strings["tool.taken"] : strings["tool.skipped"]}
                        </span>
                        <button type="button" className="qlink dose-undo" data-undo onClick={() => undo(med, time)}>{strings["tool.undo"]}</button>
                      </>
                    ) : (
                      <>
                        <button type="button" className="chip" data-taken onClick={() => mark(med, time, "taken")}>{strings["tool.taken"]}</button>
                        <button type="button" className="chip" data-skipped onClick={() => mark(med, time, "skipped")}>{strings["tool.skipped"]}</button>
                      </>
                    )}
                    <button
                      type="button"
                      className="qlink dose-remove"
                      aria-label={fill(strings["tool.removeMed"], { name: med.name })}
                      onClick={() => removeMed(med)}
                    >
                      ×
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <p className="tool-paths" data-reminder-paths>{strings["tool.reminderPaths"]}</p>
      </div>
      ) : null}

      {note ? <p className="tool-note" role="status">{note}</p> : null}

      {doses.length > 0 ? (
        <div className="tray-actions">
          <button type="button" className="qlink" onClick={exportIcs}>{strings["tool.exportIcs"]}</button>
          <button type="button" className="qlink" onClick={printReport}>{strings["tool.printReport"]}</button>
        </div>
      ) : null}

      {report ? (
        <section className="print-report" id="printed-report" aria-hidden="true">
          <h2>{strings["tool.reportTitle"]}</h2>
          <p>{report.day}</p>
          <table>
            <thead>
              <tr>
                <th>{strings["tool.name"]}</th>
                <th>{strings["tool.taken"]}</th>
                <th>{strings["tool.skipped"]}</th>
              </tr>
            </thead>
            <tbody>
              {report.rows.map((row) => (
                <tr key={row.name}>
                  <td>{row.name}</td>
                  <td>{row.taken}</td>
                  <td>{row.skipped}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            {fill(strings["tool.reportDoses"], { total: report.total })} · {fill(strings["tool.reportTaken"], { n: report.taken })} ·{" "}
            {fill(strings["tool.reportSkipped"], { n: report.skipped })}
          </p>
        </section>
      ) : null}
    </section>

        </>
  );
}
