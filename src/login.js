import "dotenv/config";
import input from "input";
import { requireEnv, createClient } from "./telegram.js";

// لاگین تلگرام و گرفتن session string

export async function runLogin() {
  const apiId = Number(process.env.TG_API_ID);
  const apiHash = process.env.TG_API_HASH;

  if (!apiId || !apiHash) {
    throw new Error("TG_API_ID و TG_API_HASH توی .env نیست");
  }

  const client = createClient({
    apiId,
    apiHash,
    session: process.env.TG_STRING_SESSION || "",
  });

  await client.start({
    phoneNumber: async () => input.text("شماره (+98...): "),
    password: async () => input.text("رمز 2FA (اگه داری): "),
    phoneCode: async () => input.text("کد: "),
    onError: (err) => console.log(err),
  });

  console.log("\n✅ لاگین موفق");
  console.log("\n👉 این رو توی .env بذار (TG_STRING_SESSION):\n");
  console.log(client.session.save());
  console.log("");

  await client.disconnect();
}
