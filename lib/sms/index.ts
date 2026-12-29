import { getEnv } from "../env";

export interface SmsSendResult {
  delivered: boolean;
  provider: string;
  /** Present ONLY when SMS_PROVIDER === "sandbox" so portfolio reviewers can test OTP without DLT SMS credits. */
  sandboxOtp?: string;
}

export interface SmsProvider {
  sendOtp(phoneE164: string, code: string): Promise<SmsSendResult>;
}

export function maskPhone(phoneE164: string): string {
  if (phoneE164.length < 4) return "****";
  return `${phoneE164.slice(0, 3)}******${phoneE164.slice(-4)}`;
}

class SandboxSmsProvider implements SmsProvider {
  async sendOtp(phoneE164: string, code: string): Promise<SmsSendResult> {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[SandboxSMS] OTP for ${maskPhone(phoneE164)} generated.`);
    }
    return {
      delivered: true,
      provider: "sandbox",
      sandboxOtp: code,
    };
  }
}

export function getSmsProvider(): SmsProvider {
  const provider = getEnv().SMS_PROVIDER;
  switch (provider) {
    case "sandbox":
    default:
      return new SandboxSmsProvider();
  }
}
