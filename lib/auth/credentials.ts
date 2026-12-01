import { store } from "@/lib/db";
import { hashPassword, isHashed } from "./password";

/**
 * Credential vault kept separate from the user records so password hashes can
 * never leak through API responses that serialise User objects.
 */
const g = globalThis as unknown as { credentialVault?: Map<string, string> };
const vault: Map<string, string> = g.credentialVault ?? (g.credentialVault = new Map());

let warnedSeed = false;

function seedPassword(): string | null {
  if (process.env.SEED_PASSWORD) return process.env.SEED_PASSWORD;
  if (process.env.NODE_ENV !== "production") {
    if (!warnedSeed) {
      warnedSeed = true;
      console.warn("[auth] SEED_PASSWORD not set; seed accounts use the dev default password.");
    }
    return "Palsu@dev2025";
  }
  return null; // production: seed accounts have no usable password until set
}

/** Moves any plaintext/hashed password off user records into the vault; gives seed users a hash. */
export function syncCredentials(): void {
  for (const u of store.users) {
    if (u.password) {
      vault.set(u.id, isHashed(u.password) ? u.password : hashPassword(u.password));
      u.password = null;
    } else if (!vault.has(u.id)) {
      const isPendingApplicant = u.role === "STUDENT" && u.enrollmentStatus === "APPLICANT" && !u.passwordSet;
      const seed = seedPassword();
      if (!isPendingApplicant && seed) vault.set(u.id, hashPassword(seed));
    }
  }
}

export function getPasswordHash(userId: string): string | undefined {
  syncCredentials();
  return vault.get(userId);
}

export function setPassword(userId: string, plain: string): void {
  vault.set(userId, hashPassword(plain));
}

export function clearCredentials(): void {
  vault.clear();
}

/** Remove password fields from a user-like object before returning it. */
export function stripPassword<T>(user: T): T {
  if (user && typeof user === "object") {
    const { password: _p, ...rest } = user as any;
    return rest as T;
  }
  return user;
}
