export type DemoLoginResult =
  | { ok: true; redirect: string }
  | { ok: false; error: string };

export async function startDemoLogin(
  body?: Record<string, unknown>
): Promise<DemoLoginResult> {
  try {
    const res = await fetch("/api/auth/demo", {
      method: "POST",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = (await res.json().catch(() => ({}))) as {
      redirect?: string;
      error?: string;
    };
    if (!res.ok) {
      return {
        ok: false,
        error:
          data.error ||
          "Demo login failed. If Supabase is configured, complete setup in DEPLOYMENT.md.",
      };
    }
    return { ok: true, redirect: data.redirect || "/dashboard" };
  } catch {
    return {
      ok: false,
      error: "Could not reach the server. Make sure the app is running.",
    };
  }
}

export function finishDemoLogin(redirect: string) {
  window.location.assign(redirect);
}

export function shouldAutoStartDemo(searchParams: URLSearchParams): boolean {
  const demo = searchParams.get("demo");
  return demo === "1" || demo === "true";
}
