import "dotenv/config";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { cleanUsername } from "./utils.js";

/** خواندن credentialهای تلگرام از .env */
export function requireEnv() {
  const apiId = Number(process.env.TG_API_ID);
  const apiHash = process.env.TG_API_HASH;
  const session = process.env.TG_STRING_SESSION;

  if (!apiId || !apiHash) {
    throw new Error("TG_API_ID و TG_API_HASH توی .env نیست");
  }
  if (!session) {
    throw new Error("TG_STRING_SESSION نیست — اول npm run login بزن");
  }

  return { apiId, apiHash, session };
}

/** ساخت کلاینت GramJS */
export function createClient({ apiId, apiHash, session }) {
  return new TelegramClient(new StringSession(session), apiId, apiHash, {
    connectionRetries: 5,
  });
}

/** resolve کردن chat — me = Saved Messages */
export async function resolveEntity(client, ref) {
  if (!ref || ref === "me") return "me";
  return client.getEntity(cleanUsername(ref));
}

/** ارسال پیام به entity (از جمله me) */
export async function sendTo(client, entity, message) {
  await client.sendMessage(entity, { message });
}
