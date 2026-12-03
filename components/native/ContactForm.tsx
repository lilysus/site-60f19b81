"use client";

import { useState } from "react";
import type { UiStrings } from "../../lib/ui-strings";
import { reportEvent } from "../../lib/events";

type State = "idle" | "sending" | "done" | "error";

export default function ContactForm({ strings }: { strings: UiStrings }) {
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      topic: String(data.get("topic") ?? ""),
      message: String(data.get("message") ?? ""),
    };
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok || body.ok !== true) {
        setError(body.error || strings["contact.fail"]);
        setState("error");
        reportEvent("task_error", { reason: body.error || "contact_failed" });
        return;
      }
      setState("done");
      reportEvent("task_complete", { task: "contact", lane: "cloud" });
      form.reset();
    } catch {
      setError(strings["contact.fail"]);
      setState("error");
      reportEvent("task_error", { reason: "contact_failed" });
    }
  }

  return (
    <form
      className="form-shell"
      data-shipsite-contact
      onSubmit={submit}
      aria-labelledby="contact-form-title"
    >
      <h2 className="section-title" id="contact-form-title">
        {strings["site.formTitle"]}
      </h2>
      <div className="form-card">
        <div className="field">
          <label htmlFor="contact-name">
            {strings["site.formName"]}{" "}
            <span className="optional">({strings["site.formOptional"]})</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder={strings["site.formNamePlaceholder"]}
          />
        </div>
        <div className="field">
          <label htmlFor="contact-email">{strings["contact.email"]}</label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={strings["site.formEmailPlaceholder"]}
          />
          <p className="field-hint">{strings["site.formEmailHint"]}</p>
        </div>
        <div className="field">
          <label htmlFor="contact-topic">{strings["site.formTopic"]}</label>
          <select id="contact-topic" name="topic" defaultValue="reminder">
            <option value="reminder">{strings["site.formTopicReminder"]}</option>
            <option value="log">{strings["site.formTopicLog"]}</option>
            <option value="billing">{strings["site.formTopicBilling"]}</option>
            <option value="delete">{strings["site.formTopicDelete"]}</option>
            <option value="other">{strings["site.formTopicOther"]}</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="contact-message">{strings["contact.message"]}</label>
          <textarea
            id="contact-message"
            name="message"
            required
            minLength={10}
            placeholder={strings["contact.messagePlaceholder"]}
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={state === "sending"}>
          {state === "sending" ? strings["contact.sending"] : strings["contact.submit"]}
        </button>
        <p className="status" data-shipsite-status role="status" aria-live="polite" data-state={state} data-error={error || undefined}>
          {state === "done"
            ? strings["contact.ok"]
            : state === "error"
              ? strings["contact.fail"]
              : ""}
        </p>
      </div>
    </form>
  );
}
