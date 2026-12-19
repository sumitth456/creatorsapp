import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { sendMail } = vi.hoisted(() => ({ sendMail: vi.fn() }));

vi.mock("nodemailer", () => ({
  default: { createTransport: vi.fn(() => ({ sendMail })) }
}));

import nodemailer from "nodemailer";
import { EmailConfigurationError, EmailDeliveryError, sendEmail } from "@/lib/email";

const smtpKeys = ["SMTP_HOST", "SMTP_PORT", "SMTP_SECURE", "SMTP_USER", "SMTP_PASS", "EMAIL_FROM"] as const;
const originalEnv = Object.fromEntries(smtpKeys.map((key) => [key, process.env[key]]));

describe("SMTP email delivery", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.SMTP_HOST = "smtp.gmail.com";
    process.env.SMTP_PORT = "587";
    process.env.SMTP_SECURE = "false";
    process.env.SMTP_USER = "creator@example.com";
    process.env.SMTP_PASS = "test-only-password";
    process.env.EMAIL_FROM = "Creators.app <creator@example.com>";
    sendMail.mockResolvedValue({ messageId: "test-message" });
  });

  afterEach(() => {
    for (const key of smtpKeys) {
      const value = originalEnv[key];
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  it("awaits sendMail using Gmail STARTTLS and server-side credentials", async () => {
    await expect(sendEmail("fan@example.com", "Verification", "Your code is 123456.")).resolves.toBeUndefined();

    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      requireTLS: true,
      auth: { user: "creator@example.com", pass: "test-only-password" },
      tls: { minVersion: "TLSv1.2" }
    });
    expect(sendMail).toHaveBeenCalledWith({
      from: "Creators.app <creator@example.com>",
      to: "fan@example.com",
      subject: "Verification",
      text: "Your code is 123456."
    });
  });

  it("waits for the SMTP server to accept the message", async () => {
    let releaseSend!: () => void;
    sendMail.mockImplementationOnce(() => new Promise<void>((resolve) => { releaseSend = resolve; }));
    let completed = false;
    const sending = sendEmail("fan@example.com", "Verification", "Code").then(() => { completed = true; });

    await Promise.resolve();
    expect(completed).toBe(false);
    releaseSend();
    await sending;
    expect(completed).toBe(true);
  });

  it("rejects when SMTP configuration is incomplete", async () => {
    delete process.env.SMTP_PASS;
    await expect(sendEmail("fan@example.com", "Verification", "Code")).rejects.toBeInstanceOf(EmailConfigurationError);
    expect(sendMail).not.toHaveBeenCalled();
  });

  it("classifies SMTP authentication failures without exposing provider details", async () => {
    sendMail.mockRejectedValueOnce(Object.assign(new Error("private SMTP response"), { code: "EAUTH" }));
    await expect(sendEmail("fan@example.com", "Verification", "Code")).rejects.toMatchObject({
      name: EmailDeliveryError.name,
      reason: "authentication",
      message: "SMTP authentication failed."
    });
  });

  it("reports delivery failures without exposing provider details", async () => {
    sendMail.mockRejectedValueOnce(Object.assign(new Error("private SMTP response"), { code: "ECONNECTION" }));
    await expect(sendEmail("fan@example.com", "Verification", "Code")).rejects.toMatchObject({
      name: EmailDeliveryError.name,
      reason: "delivery",
      message: "SMTP delivery failed."
    });
  });
});
