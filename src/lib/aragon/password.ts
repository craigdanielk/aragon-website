import { createHash, scrypt } from "node:crypto";

// Shared with scripts/create-admin.mjs. Changing any value here invalidates
// every password.
const PARAMS = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

/** The key a password turns into. This, never the password, is sent to the database. */
export function deriveVerifier(email: string, password: string): Promise<string> {
  const salt = `aragon-admin:${email.trim().toLowerCase()}`;
  return new Promise((resolve, reject) =>
    scrypt(password.normalize("NFKC"), salt, 32, PARAMS, (error, key) =>
      error ? reject(error) : resolve(key.toString("hex"))
    )
  );
}

/** What the database stores for a verifier. */
export function verifierHash(verifier: string): string {
  return createHash("sha256").update(verifier).digest("hex");
}
