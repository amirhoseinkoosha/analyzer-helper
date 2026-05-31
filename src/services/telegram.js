import "dotenv/config";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { cleanUsername } from "../utils/utils.js";

/** Read Telegram credentials from .env */
export function requireEnv() {
  const apiId = Number(process.env.TG_API_ID);
  const apiHash = process.env.TG_API_HASH;
  const session = process.env.TG_STRING_SESSION;

  if (!apiId || !apiHash) {
    throw new Error("TG_API_ID and TG_API_HASH missing in .env");
  }
  if (!session) {
    throw new Error("TG_STRING_SESSION missing — run npm run login first");
  }

  return { apiId, apiHash, session };
}

/** Create GramJS client */
export function createClient({ apiId, apiHash, session }) {
  return new TelegramClient(new StringSession(session), apiId, apiHash, {
    connectionRetries: 5,
  });
}

/** Resolve chat — me = Saved Messages */
export async function resolveEntity(client, ref) {
  if (!ref || ref === "me") return "me";
  return client.getEntity(cleanUsername(ref));
}

/** Send message to entity (including me) */
export async function sendTo(client, entity, message) {
  await client.sendMessage(entity, { message });
}
