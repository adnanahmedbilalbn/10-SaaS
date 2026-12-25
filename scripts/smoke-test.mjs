#!/usr/bin/env node
/**
 * Smoke test all 10 SaaS projects (local dev mode, no Supabase).
 * Usage: node scripts/smoke-test.mjs [port] ...
 * Default: tests all projects on their standard ports.
 */

const PROJECTS = [
  { name: "ChurnSight AI", port: 3000, dataApi: "/api/accounts", billingPlan: "growth" },
  { name: "ClassroomOS AI", port: 3001, dataApi: "/api/students", billingPlan: "classroom" },
  { name: "FlowDiag AI", port: 3002, dataApi: "/api/projects", billingPlan: "starter" },
  { name: "Ghost Writer", port: 3003, dataApi: "/api/posts", billingPlan: "creator" },
  { name: "LexiCraft AI", port: 3004, dataApi: "/api/documents", billingPlan: "solo" },
  { name: "LocalPulse AI", port: 3005, dataApi: "/api/dashboard", billingPlan: "multi" },
  { name: "PitchOS AI", port: 3006, dataApi: "/api/intake", billingPlan: "founder" },
  { name: "ReviewIQ AI", port: 3007, dataApi: "/api/dashboard", billingPlan: "solo" },
  { name: "SupplyMind AI", port: 3008, dataApi: "/api/suppliers", billingPlan: "growth" },
  { name: "TalentMap AI", port: 3009, dataApi: "/api/searches", billingPlan: "recruiter" },
];

function parseSetCookie(headers) {
  const raw = headers.getSetCookie?.() ?? [];
  return raw.map((c) => c.split(";")[0]).join("; ");
}

async function testProject({ name, port, dataApi, billingPlan }) {
  const base = `http://localhost:${port}`;
  const results = { name, port, checks: [] };

  const fail = (label, detail) => {
    results.checks.push({ label, ok: false, detail });
  };
  const pass = (label, detail = "") => {
    results.checks.push({ label, ok: true, detail });
  };

  try {
    const unauth = await fetch(`${base}${dataApi}`);
    if (unauth.status === 401) pass("unauth blocked", String(unauth.status));
    else fail("unauth blocked", `expected 401 got ${unauth.status}`);
  } catch (e) {
    fail("unauth blocked", e.message);
    return results;
  }

  let cookie = "";
  try {
    const demo = await fetch(`${base}/api/auth/demo`, { method: "POST" });
    cookie = parseSetCookie(demo.headers);
    if (!demo.ok) {
      fail("demo login", `status ${demo.status}`);
      return results;
    }
    pass("demo login");
  } catch (e) {
    fail("demo login", e.message);
    return results;
  }

  const headers = { Cookie: cookie, "Content-Type": "application/json" };

  try {
    const me = await fetch(`${base}/api/auth/me`, { headers });
    const meData = await me.json();
    if (me.ok && meData.user?.email) pass("auth/me", meData.user.email);
    else fail("auth/me", JSON.stringify(meData));
  } catch (e) {
    fail("auth/me", e.message);
  }

  try {
    const data = await fetch(`${base}${dataApi}`, { headers });
    if (data.ok) pass("data api", `${dataApi} ${data.status}`);
    else fail("data api", `${dataApi} status ${data.status}`);
  } catch (e) {
    fail("data api", e.message);
  }

  try {
    const billingGet = await fetch(`${base}/api/billing`, { headers });
    if (billingGet.ok) pass("billing GET");
    else fail("billing GET", `status ${billingGet.status}`);
  } catch (e) {
    fail("billing GET", e.message);
  }

  try {
    const billingPost = await fetch(`${base}/api/billing`, {
      method: "POST",
      headers,
      body: JSON.stringify({ plan: billingPlan }),
    });
    const body = await billingPost.json().catch(() => ({}));
    if (billingPost.status === 403 && body.error) {
      pass("billing POST", "demo blocked (expected for some apps)");
    } else if (billingPost.ok) {
      pass("billing POST", `plan ${billingPlan}`);
    } else {
      fail("billing POST", `status ${billingPost.status} ${JSON.stringify(body)}`);
    }
  } catch (e) {
    fail("billing POST", e.message);
  }

  return results;
}

async function main() {
  const filterPorts = process.argv.slice(2).map(Number).filter(Boolean);
  const targets = filterPorts.length
    ? PROJECTS.filter((p) => filterPorts.includes(p.port))
    : PROJECTS;

  console.log(`\nSmoke testing ${targets.length} project(s)...\n`);

  let allOk = true;
  for (const project of targets) {
    const r = await testProject(project);
    const failed = r.checks.filter((c) => !c.ok);
    const icon = failed.length === 0 ? "PASS" : "FAIL";
    if (failed.length) allOk = false;
    console.log(`[${icon}] ${r.name} (:${r.port})`);
    for (const c of r.checks) {
      const mark = c.ok ? "  ✓" : "  ✗";
      console.log(`${mark} ${c.label}${c.detail ? ` — ${c.detail}` : ""}`);
    }
    console.log();
  }

  process.exit(allOk ? 0 : 1);
}

main();
