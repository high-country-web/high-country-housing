interface EmailConfig {
  accountId: string;
  apiToken: string;
  from: string;
}

export async function sendVerificationEmail(
  config: EmailConfig,
  to: string,
  url: string,
  send: typeof fetch = fetch,
) {
  const response = await send(
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(config.accountId)}/email/sending/send`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiToken}`,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from: config.from,
        to: [to],
        subject: "Verify your High Country Housing email",
        text: `Welcome to High Country Housing!\n\nVerify your email address by opening this link:\n${url}\n\nThis link expires in one hour. After verifying, return to the site to sign in.\n\nIf you did not request this, you can ignore this email.`,
      }),
    },
  );
  // Do not include the provider response, credentials, or verification link in logs.
  if (!response.ok) throw new Error("Verification email delivery failed.");
  const result = (await response.json()) as {
    success?: boolean;
    result?: { permanent_bounces?: string[]; suppressed_recipients?: string[] };
  };
  if (
    !result.success ||
    result.result?.permanent_bounces?.length ||
    result.result?.suppressed_recipients?.length
  )
    throw new Error("Verification email delivery failed.");
}
