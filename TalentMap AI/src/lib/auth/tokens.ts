import crypto from "crypto";

type TokenType = "verify" | "reset";

interface StoredToken {
  email: string;
  type: TokenType;
  expires_at: number;
}

const tokens = new Map<string, StoredToken>();

export function createAuthToken(email: string, type: TokenType, ttlMinutes = 60): string {
  const token = crypto.randomBytes(32).toString("hex");
  tokens.set(token, {
    email: email.toLowerCase(),
    type,
    expires_at: Date.now() + ttlMinutes * 60 * 1000,
  });
  return token;
}

export function consumeAuthToken(token: string, type: TokenType): string | null {
  const stored = tokens.get(token);
  if (!stored || stored.type !== type) return null;
  if (stored.expires_at < Date.now()) {
    tokens.delete(token);
    return null;
  }
  tokens.delete(token);
  return stored.email;
}

export function peekAuthToken(token: string, type: TokenType): string | null {
  const stored = tokens.get(token);
  if (!stored || stored.type !== type) return null;
  if (stored.expires_at < Date.now()) return null;
  return stored.email;
}

/** @deprecated Use consumeAuthToken */
export function verifyAuthToken(
  token: string,
  purpose: TokenType
): { email: string } | null {
  const email = peekAuthToken(token, purpose);
  return email ? { email } : null;
}
