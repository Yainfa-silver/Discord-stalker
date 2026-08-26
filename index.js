require('dotenv').config();
const { Client, GatewayIntentBits, Collection, Events } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { stmts } = require('./database');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
  ],
});

client.commands = new Collection();

const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  client.commands.set(command.data.name, command);
}

const voiceTimers = new Map();

function startTracking(userId, guildId) {
  const key = `${userId}-${guildId}`;
  if (voiceTimers.has(key)) return;

  stmts.upsertUser.run(userId, 'unknown');
  stmts.startSession.run(userId, guildId, 'unknown', new Date().toISOString());

  const interval = setInterval(() => {
    stmts.addMinutes.run(1, 1, userId);
    console.log(`+1 minuto para usuario ${userId}`);
  }, 60 * 1000);

  voiceTimers.set(key, interval);
}

function stopTracking(userId, guildId) {
  const key = `${userId}-${guildId}`;
  const interval = voiceTimers.get(key);
  if (!interval) return;

  clearInterval(interval);
  voiceTimers.delete(key);

  const session = stmts.getActiveSession.get(userId, guildId);
  if (session) {
    stmts.endSession.run(new Date().toISOString(), 0, session.id);
  }
}

client.on(Events.InteractionCreate, async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction, stmts);
  } catch (error) {
    console.error(error);
    await interaction.reply({ content: 'Hubo un error al ejecutar el comando.', ephemeral: true });
  }
});

client.on(Events.VoiceStateUpdate, (oldState, newState) => {
  const userId = newState.member.id;
  const guildId = newState.guild.id;

  const wasInVoice = oldState.channel !== null;
  const isInVoice = newState.channel !== null;

  if (!wasInVoice && isInVoice) {
    startTracking(userId, guildId);
  } else if (wasInVoice && !isInVoice) {
    stopTracking(userId, guildId);
  } else if (wasInVoice && isInVoice && oldState.channel.id !== newState.channel.id) {
    stopTracking(userId, guildId);
    startTracking(userId, guildId);
  }
});

client.once(Events.ClientReady, () => {
  console.log(`Bot listo como ${client.user.tag}`);
});

client.login(process.env.DISCORD_TOKEN);
