import { betterAuth } from "better-auth";
import { username } from "better-auth/plugins";
import { memoryAdapter } from "better-auth/adapters/memory";
import { authPolicy } from "./dist/auth/policy.js";
import assert from "node:assert/strict";
const db = {
  users: [],
  auth_accounts: [],
  auth_sessions: [],
  verification: [],
};
const a = betterAuth({
  ...authPolicy,
  database: memoryAdapter(db),
  baseURL: "http://localhost:3001",
  secret: crypto.randomUUID(),
  plugins: [username()],
  advanced: {},
  rateLimit: { enabled: false },
});
const body = {
  username: "testuser",
  email: "test@example.org",
  password: "some-password-here",
  name: "testuser",
};
for (const method of ["signUpEmail", "signInUsername", "signInEmail"]) {
  const r = await a.api[method]({ body, asResponse: true });
  console.log(method, r.status);
  assert.ok(r.ok);
}
db.users[0].status = "suspended";
assert.equal(
  (await a.api.signInUsername({ body, asResponse: true })).status,
  403,
);
