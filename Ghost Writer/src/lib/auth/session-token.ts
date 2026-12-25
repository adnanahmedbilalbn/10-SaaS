import crypto from "crypto";
import type { SessionUser } from "@/types";

export const SESSION_COOKIE = "gw_session";
const SECRET = process.env.SESSION_SECRET || "ghostwriter-dev-secret-change-in-production";

export function signSession(payload: SessionUser): string {
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionUser | null {
  try {
    const [data, sig] = token.split(".");
    if (!data || !sig) return null;
    const expected = crypto.createHmac("sha256", SECRET).update(data).digest("base64url");
    if (sig !== expected) return null;
    return JSON.parse(Buffer.from(data, "base64url").toString()) as SessionUser;
  } catch {
    return null;
  }
}

export function isEmailVerified(user: SessionUser): boolean {
  return user.is_demo || Boolean(user.email_verified);
}
