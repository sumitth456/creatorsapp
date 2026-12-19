import nodemailer from "nodemailer";

export class EmailConfigurationError extends Error {
  constructor() {
    super("SMTP email delivery is not configured.");
    this.name = "EmailConfigurationError";
  }
}

export class EmailDeliveryError extends Error {
  readonly reason: "authentication" | "delivery";

  constructor(reason: "authentication" | "delivery") {
    super(reason === "authentication" ? "SMTP authentication failed." : "SMTP delivery failed.");
    this.name = "EmailDeliveryError";
    this.reason = reason;
  }
}

type SmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  from: string;
};

function smtpConfig(): SmtpConfig {
  const { SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS, EMAIL_FROM } = process.env;
  const port = Number(SMTP_PORT);
  if (
    !SMTP_HOST ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !["true", "false"].includes(SMTP_SECURE ?? "") ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !EMAIL_FROM
  ) {
    throw new EmailConfigurationError();
  }

  return {
    host: SMTP_HOST,
    port,
    secure: SMTP_SECURE === "true",
    user: SMTP_USER,
    password: SMTP_PASS,
    from: EMAIL_FROM
  };
}

export function assertEmailDeliveryReady() {
  smtpConfig();
}

export async function sendEmail(to: string, subject: string, text: string) {
  const config = smtpConfig();
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    requireTLS: !config.secure,
    auth: { user: config.user, pass: config.password },
    tls: { minVersion: "TLSv1.2" }
  });

  try {
    await transporter.sendMail({ from: config.from, to, subject, text });
  } catch (error) {
    const smtpError = error as { code?: unknown; responseCode?: unknown };
    if (smtpError.code === "EAUTH" || smtpError.responseCode === 535 || smtpError.responseCode === 534) {
      throw new EmailDeliveryError("authentication");
    }
    throw new EmailDeliveryError("delivery");
  }
}
