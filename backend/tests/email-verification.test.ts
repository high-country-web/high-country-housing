import { describe, expect, test } from "bun:test";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { username } from "better-auth/plugins";
import { createAuthPolicy } from "../src/auth/policy.js";
import { sendVerificationEmail } from "../src/email.js";

describe("email verification", () => {
  test("password users must verify before email or username sign-in", async () => {
    const emails: string[] = [];
    const policy = createAuthPolicy();
    const database = {
      users: [],
      auth_accounts: [],
      auth_sessions: [],
      verification: [],
      auth_rate_limits: [],
    } as Record<string, Record<string, unknown>[]>;
    const auth = betterAuth({
      ...policy,
      baseURL: "http://localhost:3001",
      basePath: "/auth",
      secret: "test-secret-at-least-32-characters-long",
      database: memoryAdapter(database),
      plugins: [username()],
      rateLimit: { enabled: false },
      emailVerification: {
        sendOnSignUp: true,
        sendOnSignIn: true,
        autoSignInAfterVerification: false,
        sendVerificationEmail: async ({ url }) => {
          emails.push(url);
        },
      },
    });
    const request = (path: string, body: unknown) =>
      auth.handler(
        new Request(`http://localhost:3001/auth/${path}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
      );
    const password = "valid-test-password-123";
    const created = await request("sign-up/email", {
      username: "testuser",
      name: "Test",
      email: "test@example.com",
      password,
    });
    expect(created.status).toBe(200);
    expect((await created.json()).token).toBeNull();
    expect(emails.length).toBe(1);
    for (const [path, identity] of [
      ["sign-in/email", { email: "test@example.com" }],
      ["sign-in/username", { username: "testuser" }],
    ] as const) {
      const response = await request(path, { ...identity, password });
      expect(response.status).toBe(403);
      expect((await response.json()).code).toBe("EMAIL_NOT_VERIFIED");
    }
    const verified = await auth.handler(new Request(emails[0]!));
    expect(verified.status).toBe(302);
    expect(verified.headers.get("location")).not.toContain("error=");
    for (const [path, identity] of [
      ["sign-in/email", { email: "test@example.com" }],
      ["sign-in/username", { username: "testuser" }],
    ] as const) {
      const response = await request(path, { ...identity, password });
      expect(response.status).toBe(200);
      expect((await response.json()).token).toBeTruthy();
    }
    const signedIn = await request("sign-in/email", {
      email: "test@example.com",
      password,
    });
    const cookie = signedIn.headers
      .getSetCookie()
      .map((value) => value.split(";")[0])
      .join("; ");
    database.users[0]!.email_verified = false;
    const staleSession = await auth.handler(
      new Request("http://localhost:3001/auth/get-session", {
        headers: { cookie },
      }),
    );
    expect(staleSession.status).toBe(403);
    const recovery = await auth.handler(
      new Request("http://localhost:3001/auth/send-verification-email", {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie },
        body: JSON.stringify({ email: "test@example.com" }),
      }),
    );
    expect(recovery.status).toBe(200);
  });

  test("Cloudflare receives the configured sender and verification link", async () => {
    let payload: Record<string, unknown> = {};
    const fakeFetch = (async (url, options) => {
      expect(String(url)).toContain(
        "/accounts/test-account/email/sending/send",
      );
      expect(new Headers(options?.headers).get("Authorization")).toBe(
        "Bearer test-token",
      );
      payload = JSON.parse(String(options?.body));
      return Response.json({
        success: true,
        result: { queued: ["test@example.com"] },
      });
    }) as typeof fetch;
    await sendVerificationEmail(
      {
        accountId: "test-account",
        apiToken: "test-token",
        from: "noreply@example.com",
      },
      "test@example.com",
      "https://example.com/verify",
      fakeFetch,
    );
    expect(payload.from).toBe("noreply@example.com");
    expect(payload.to).toEqual(["test@example.com"]);
    expect(payload.text).toContain("https://example.com/verify");
  });

  test("provider failures surface without exposing provider details", async () => {
    for (const response of [
      new Response("secret provider details", { status: 401 }),
      Response.json({ success: false }),
      Response.json({
        success: true,
        result: { permanent_bounces: ["test@example.com"] },
      }),
    ]) {
      const fakeFetch = (async () => response) as typeof fetch;
      await expect(
        sendVerificationEmail(
          {
            accountId: "test",
            apiToken: "secret",
            from: "noreply@example.com",
          },
          "test@example.com",
          "https://example.com/verify",
          fakeFetch,
        ),
      ).rejects.toThrow("Verification email delivery failed.");
    }
  });
});
