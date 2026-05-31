import { NewMessage } from "telegram/events/index.js";
import { loadConfig, validateConfig } from "./config/config.js";
import { parseMessage } from "./core/parser.js";
import { scoreProject } from "./core/scorer.js";
import { formatAnalysis } from "./core/format.js";
import { loadState, saveState, upsertProject, projectKey } from "./config/state.js";
import { handleOwnerCommand } from "./commands/commands.js";
import { requireEnv, createClient, resolveEntity, sendTo } from "./services/telegram.js";
import { cleanUsername } from "./utils/utils.js";

// Core — listen to messages, analyze, and send reports

/** Initial sync: don't spam from old messages */
async function syncSource(client, source, state) {
  const entity = await client.getEntity(cleanUsername(source.username));
  const chatId = String(entity.id);

  if (!state.lastMessageIdByChat[chatId]) {
    const msgs = await client.getMessages(entity, { limit: 5 });
    const maxId = Math.max(0, ...msgs.map((m) => m.id || 0));
    state.lastMessageIdByChat[chatId] = maxId;
    console.log(`ℹ️  sync @${source.username} — lastId=${maxId}`);
  }

  return { ...source, entity, chatId };
}

/** Process a new message from source */
async function analyzeMessage({ client, msg, source, config, state, outputEntity, highScoreEntity }) {
  const chatId = String(msg.chatId);
  const text = msg.message || "";

  const last = state.lastMessageIdByChat[chatId] || 0;
  if (msg.id <= last) return;

  state.lastMessageIdByChat[chatId] = msg.id;

  const parsed = parseMessage(text, { skillKeywords: config.skills?.detect || [] });
  const scored = scoreProject(parsed, config);
  const report = formatAnalysis(parsed, scored, {
    msgId: msg.id,
    sourceId: source.id,
    sourceLabel: source.label,
  }, config);

  upsertProject(state, {
    id: projectKey(source.id, msg.id),
    sourceId: source.id,
    sourceLabel: source.label,
    msgId: msg.id,
    chatId,
    parsed,
    scored,
    status: "pending",
    receivedAt: new Date().toISOString(),
  });

  saveState(state);

  const minNotify = config.output.minScoreToNotify ?? 0;
  if (scored.score < minNotify) {
    console.log(`⏭️  #${msg.id} score=${scored.score} (< ${minNotify})`);
    return;
  }

  await sendTo(client, outputEntity, report);

  const minHigh = config.output.minScoreForHighChannel ?? 70;
  if (highScoreEntity && scored.score >= minHigh) {
    await sendTo(client, highScoreEntity, `🔥 High score (${scored.score})\n\n${report}`);
  }

  console.log(`✅ ${source.id} #${msg.id} — score ${scored.score}`);
}

export async function runBot() {
  const config = loadConfig();
  const errors = validateConfig(config);
  if (errors.length) {
    throw new Error(errors.map((e) => `- ${e}`).join("\n"));
  }

  const env = requireEnv();
  const client = createClient(env);
  await client.connect();
  console.log("✅ Connected");

  const state = loadState();
  const sources = [];

  for (const source of config.sources.filter((s) => s.enabled !== false)) {
    sources.push(await syncSource(client, source, state));
  }
  saveState(state);

  const sourceByChatId = new Map(sources.map((s) => [s.chatId, s]));
  const outputEntity = await resolveEntity(client, config.output.chat);
  const highScoreEntity = config.output.highScoreChannel
    ? await resolveEntity(client, config.output.highScoreChannel)
    : null;

  const me = await client.getMe();
  const defaultSourceId = sources[0]?.id;

  client.addEventHandler(async (event) => {
    const msg = event.message;
    if (!msg) return;

    const text = msg.message || "";

    // Owner commands (e.g. /approve)
    if (text.startsWith("/")) {
      const isMine = msg.out || String(msg.senderId) === String(me.id);
      if (!isMine) return;

      const reply = handleOwnerCommand(text, { state, defaultSourceId });
      if (reply) {
        await sendTo(client, outputEntity, reply);
        saveState(state);
      }
      return;
    }

    // Message from source
    const source = sourceByChatId.get(String(msg.chatId));
    if (!source) return;

    await analyzeMessage({
      client,
      msg,
      source,
      config,
      state,
      outputEntity,
      highScoreEntity,
    });
  }, new NewMessage({}));

  console.log(`👂 Listening to: ${sources.map((s) => `@${s.username}`).join(", ")}`);
  console.log(`📤 Output → ${config.output.chat}`);
}
