const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const { initDb } = require('./src/database');
const { sendWebhookAlert } = require('./src/utils/webhook');
const config = require('./config');

// Create the Discord client
const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.commands = new Collection();
client.db = initDb();
client.sendWebhookAlert = sendWebhookAlert;

// Load commands from src/commands
const commandsPath = path.join(__dirname, 'src', 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  if (command?.data && command?.execute) {
    client.commands.set(command.data.name, command);
  } else {
    console.warn(`Skipping invalid command file: ${file}`);
  }
}

// Load events from src/events
const eventsPath = path.join(__dirname, 'src', 'events');
const eventFiles = fs.readdirSync(eventsPath).filter((file) => file.endsWith('.js'));

for (const file of eventFiles) {
  const filePath = path.join(eventsPath, file);
  const event = require(filePath);
  if (event?.name && typeof event.execute === 'function') {
    if (event.once) {
      client.once(event.name, (...args) => event.execute(...args));
    } else {
      client.on(event.name, (...args) => event.execute(...args));
    }
  }
}

// Global error handlers
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
  sendWebhookAlert(`Unhandled promise rejection: ${reason}`);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  sendWebhookAlert(`Uncaught exception: ${error.stack || error.message || error}`);
});

// Login to Discord
if (config.discord.token) {
  client.login(config.discord.token);
} else {
  const message = 'Discord token is missing in config.js';
  console.error(message);
  sendWebhookAlert(message);
}
