import "dotenv/config";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { NewMessage } from "telegram/events/index.js";
import { loadConfig, validateConfig } from "./config.js";
import { parseMessage } from "./parser.js";
import { scoreProject } from "./scorer.js";
import { formatAnalysis } from "./format.js";
import {
  loadState,
  saveState,
  upsertProject,
  projectKey,
} from "./state.js";
import { handleOwnerCommand } from "./commands.js";

function requireEnv() {
  const apiId = Number(process.env.TG_API_ID);
  const apiHash = process.env.TG_API_HASH;
  const session = process.env.TG_STRING_SESSION;

  if (!apiId || !apiHash) {
    throw new Error("Missing TG_API_ID / TG_API_HASH in .env");
  }
  if (!session) {
    throw new Error("Missing TG_STRING_SESSION — run: npm run login");
  }

  return { apiId, apiHash, session };
}

async function resolveEntity(client, ref) {
  if (!ref || ref === "me") return "me";
  return client.getEntity(ref.replace(/^@/, ""));
}

async function bootstrapSources(client, sources, state) {
  const enabled = sources.filter((s) => s.enabled !== false);
  const resolved = [];

  for (const source of enabled) {
    const entity = await client.getEntity(source.username.replace(/^@/, ""));
    const chatId = String(entity.id);
    resolved.push({ ...source, entity, chatId });

    if (!state.lastMessageIdByChat[chatId]) {
      const msgs = await client.getMessages(entity, { limit: 5 });
      const maxId = Math.max(0, ...msgs.map((m) => m.id || 0));
      state.lastMessageIdByChat[chatId] = maxId;
      console.log(`ℹ️  Initial sync @${source.username} — lastMessageId=${maxId}`);
    }
  }

  saveState(state);
  return resolved;
}

export async function runBot() {
  const config = loadConfig();
  const errors = validateConfig(config);
  if (errors.length) {
    throw new Error(`Invalid config:\n${errors.map((e) => `- ${e}`).join("\n")}`);
  }

  const { apiId, apiHash, session } = requireEnv();
  const client = new TelegramClient(new StringSession(session), apiId, apiHash, {
    connectionRetries: 5,
  });

  await client.connect();
  console.log("✅ Client connected");

  const state = loadState();
  const sources = await bootstrapSources(client, config.sources, state);
  const chatIdToSource = new Map(sources.map((s) => [s.chatId, s]));
  const defaultSourceId = sources[0]?.id;

  const outputEntity = await resolveEntity(client, config.output.chat);
  let highScoreEntity = null;
  if (config.output.highScoreChannel) {
    highScoreEntity = await resolveEntity(client, config.output.highScoreChannel);
  }

  const me = await client.getMe();

  client.addEventHandler(async (event) => {
    const msg = event.message;
    if (!msg) return;

    const chatId = String(msg.chatId);
    const text = msg.message || "";

    if (text.startsWith("/")) {
      const isFromMe = msg.out || String(msg.senderId) === String(me.id);
      if (isFromMe) {
        const reply = await handleOwnerCommand(text, { state, defaultSourceId });
        if (reply) {
          await client.sendMessage(outputEntity, { message: reply });
          saveState(state);
        }
      }
      return;
    }

    const source = chatIdToSource.get(chatId);
    if (!source) return;

    const last = state.lastMessageIdByChat[chatId] || 0;
    if (msg.id <= last) return;

    state.lastMessageIdByChat[chatId] = msg.id;
    saveState(state);

    const parsed = parseMessage(text, {
      skillKeywords: config.skills?.detect || [],
    });
    const scored = scoreProject(parsed, config);
    const report = formatAnalysis(parsed, scored, {
      msgId: msg.id,
      sourceId: source.id,
      sourceLabel: source.label,
    }, config);

    const project = {
      id: projectKey(source.id, msg.id),
      sourceId: source.id,
      sourceLabel: source.label,
      msgId: msg.id,
      chatId,
      parsed,
      scored,
      status: "pending",
      receivedAt: new Date().toISOString(),
    };
    upsertProject(state, project);
    saveState(state);

    const minNotify = config.output.minScoreToNotify ?? 0;
    if (scored.score < minNotify) {
      console.log(`Skipped notify #${msg.id} score=${scored.score} (< ${minNotify})`);
      return;
    }

    await client.sendMessage(outputEntity, { message: report });

    const minHigh = config.output.minScoreForHighChannel ?? 70;
    if (highScoreEntity && scored.score >= minHigh) {
      await client.sendMessage(highScoreEntity, {
        message: `🔥 High score (${scored.score})\n\n${report}`,
      });
    }

    console.log(`Analyzed ${source.id} #${msg.id} — score ${scored.score}`);
  }, new NewMessage({}));

  const labels = sources.map((s) => `@${s.username}`).join(", ");
  console.log(`👂 Listening: ${labels}`);
  console.log(`📤 Output → ${config.output.chat}`);
}
