import crypto from "crypto";
import type { SessionUser, Project } from "@/types";
import { MOCK_USER, MOCK_PROJECTS } from "@/lib/mock-data";

type StoredUser = SessionUser & {
  password_hash?: string;
  projects: Project[];
};

declare const globalThis: {
  __fd_users?: Map<string, StoredUser>;
  __fd_emailIndex?: Map<string, string>;
} & typeof global;

const users: Map<string, StoredUser> =
  globalThis.__fd_users ?? (globalThis.__fd_users = new Map());
const emailIndex: Map<string, string> =
  globalThis.__fd_emailIndex ?? (globalThis.__fd_emailIndex = new Map());

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "fd-salt").digest("hex");
}

function stripSensitive(user: StoredUser): SessionUser {
  const { password_hash: _, projects: __, ...session } = user;
  return session;
}

export function createLocalUser(
  email: string,
  password: string,
  fullName: string
): SessionUser {
  if (emailIndex.has(email.toLowerCase())) {
    throw new Error("Email already registered");
  }

  const id = `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const trialEnds = new Date();
  trialEnds.setDate(trialEnds.getDate() + 14);

  const user: StoredUser = {
    id,
    email: email.toLowerCase(),
    full_name: fullName,
    company: "",
    subscription_tier: null,
    subscription_status: "trialing",
    subscription_expires_at: null,
    trial_ends_at: trialEnds.toISOString(),
    stripe_customer_id: null,
    is_demo: false,
    created_at: new Date().toISOString(),
    password_hash: hashPassword(password),
    projects: [],
  };

  users.set(id, user);
  emailIndex.set(email.toLowerCase(), id);
  return stripSensitive(user);
}

export function authenticateLocalUser(email: string, password: string): SessionUser | null {
  const id = emailIndex.get(email.toLowerCase());
  if (!id) return null;
  const user = users.get(id);
  if (!user || user.password_hash !== hashPassword(password)) return null;
  return stripSensitive(user);
}

export function getLocalUser(id: string): StoredUser | null {
  return users.get(id) || null;
}

export function updateLocalUser(id: string, updates: Partial<StoredUser>): SessionUser | null {
  const user = users.get(id);
  if (!user) return null;
  Object.assign(user, updates);
  users.set(id, user);
  return stripSensitive(user);
}

export function getLocalProjects(userId: string): Project[] {
  const user = users.get(userId);
  if (!user) return [];
  return user.projects;
}

export function getLocalProject(userId: string, projectId: string): Project | null {
  const user = users.get(userId);
  if (!user) return null;
  return user.projects.find((p) => p.id === projectId) || null;
}

export function addLocalProject(userId: string, project: Project): Project | null {
  const user = users.get(userId);
  if (!user) return null;
  user.projects.unshift(project);
  users.set(userId, user);
  return project;
}

export function updateLocalProject(userId: string, projectId: string, updates: Partial<Project>): Project | null {
  const user = users.get(userId);
  if (!user) return null;
  const index = user.projects.findIndex((p) => p.id === projectId);
  if (index === -1) return null;
  user.projects[index] = { ...user.projects[index], ...updates };
  users.set(userId, user);
  return user.projects[index];
}

export function createDemoUser(): SessionUser {
  const demo: StoredUser = {
    ...MOCK_USER,
    password_hash: undefined,
    projects: MOCK_PROJECTS.map((p) => ({ ...p, user_id: MOCK_USER.id })),
  };
  users.set(demo.id, demo);
  emailIndex.set(demo.email, demo.id);
  return stripSensitive(demo);
}

export function getDemoUser(): SessionUser {
  const existing = users.get(MOCK_USER.id);
  if (existing) return stripSensitive(existing);
  return createDemoUser();
}

export function seedDemoIfEmpty() {
  if (!users.has(MOCK_USER.id)) {
    createDemoUser();
  }
}

seedDemoIfEmpty();
