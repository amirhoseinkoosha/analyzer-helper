import "dotenv/config";
import input from "input";
import { requireEnv, createClient } from "./services/telegram.js";

// Telegram login and get session string

export async function runLogin() {
  const apiId = Number(process.env.TG_API_ID);
  const apiHash = process.env.TG_API_HASH;

  if (!apiId || !apiHash) {
    throw new Error("TG_API_ID and TG_API_HASH missing in .env");
  }

  const client = createClient({
    apiId,
    apiHash,
    session: process.env.TG_STRING_SESSION || "",
  });

  await client.start({
    phoneNumber: async () => input.text("Phone number (+98...): "),
    password: async () => input.text("2FA password (if any): "),
    phoneCode: async () => input.text("Code: "),
    onError: (err) => console.log(err),
  });

  console.log("\n✅ Login successful");
  console.log("\n👉 Put this in .env (TG_STRING_SESSION):\n");
  console.log(client.session.save());
  console.log("");

  await client.disconnect();
}
