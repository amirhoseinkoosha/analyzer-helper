import "dotenv/config";
import { TelegramClient } from "telegram";
import input from "input";
import { StringSession } from "telegram/sessions/index.js";

export async function runLogin() {
  const apiId = Number(process.env.TG_API_ID);
  const apiHash = process.env.TG_API_HASH;

  if (!apiId || !apiHash) {
    throw new Error("Missing TG_API_ID / TG_API_HASH in .env");
  }

  const stringSession = new StringSession(process.env.TG_STRING_SESSION || "");
  const client = new TelegramClient(stringSession, apiId, apiHash, {
    connectionRetries: 5,
  });

  await client.start({
    phoneNumber: async () => input.text("Phone (+98...): "),
    password: async () => input.text("2FA password (if enabled): "),
    phoneCode: async () => input.text("Code: "),
    onError: (err) => console.log(err),
  });

  console.log("\n✅ Logged in");
  console.log("\n👉 Add this to .env as TG_STRING_SESSION:\n");
  console.log(client.session.save());
  console.log("");

  await client.disconnect();
}
