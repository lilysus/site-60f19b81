// The site's own entrance and tool telemetry: a tiny client helper that sends
// one small POST per event to /api/_site/events. It never blocks the tool and
// never carries what the visitor typed.
type EventProps = Record<string, string | number | boolean>;

export function reportEvent(name: string, props: EventProps = {}): void {
  if (typeof window === "undefined") return;
  try {
    const body = JSON.stringify({ name, props });
    // A beacon survives the page being left; a keepalive fetch does not, and the
    // browser reports the cancelled one as a failed same-origin request.
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const beacon = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/_site/events", beacon)) return;
    }
    void fetch("/api/_site/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    /* telemetry never blocks the tool */
  }
}

function referrerHost(): string {
  try {
    return document.referrer ? new URL(document.referrer).host : "";
  } catch {
    return "";
  }
}

export function reportPageView(path: string): void {
  if (typeof window === "undefined") return;
  let entrance = true;
  try {
    entrance = window.sessionStorage.getItem("shipsite:entrance") !== "1";
    window.sessionStorage.setItem("shipsite:entrance", "1");
  } catch {
    entrance = true;
  }
  const referrer = referrerHost();
  reportEvent("page_view", {
    path,
    entrance,
    referrer_host: referrer,
  });
}
