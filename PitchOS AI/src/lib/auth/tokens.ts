import crypto from "crypto";

export function createAuthToken(email: string, purpose: "verify" | "reset", expiresMinutes: number): string {
  const payload = {
    email,
    purpose,
    exp: Date.now() + expiresMinutes * 60 * 1000,
  };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const secret = process.env.SESSION_SECRET || "supplymind-dev-secret-change-in-production";
  const sig = crypto.createHmac("sha256", secret).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifyAuthToken(
  token: string,
  purpose: "verify" | "reset"
): { email: string } | null {
  try {
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;
    const secret = process.env.SESSION_SECRET || "supplymind-dev-secret-change-in-production";
    const expected = crypto.createHmac("sha256", secret).update(data).digest("base64url");
    if (sig !== expected) return null;
    const payload = JSON.parse(Buffer.from(data, "base64url").toString());
    if (payload.purpose !== purpose || payload.exp < Date.now()) return null;
    return { email: payload.email };
  } catch {
    return null;
  }
}

export function consumeAuthToken(
  token: string,
  purpose: "verify" | "reset"
): string | null {
  const result = verifyAuthToken(token, purpose);
  return result?.email || null;
}
