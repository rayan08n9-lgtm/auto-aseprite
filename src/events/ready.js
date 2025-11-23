const { REST, Routes } = require('discord.js');
const http = require('http');
const { sendWebhookAlert } = require('../utils/webhook');
const config = require('../../config');

module.exports = {
  name: 'ready',
  once: true,
  async execute(client) {
    // Log bot identity
    console.log(`Logged in as ${client.user.tag}`);

    // Register slash commands for the dev guild
    const { appId, devGuildId, token } = config.discord;
    if (appId && devGuildId && token) {
      const rest = new REST({ version: '10' }).setToken(token);
      const commands = client.commands.map((cmd) => cmd.data.toJSON());

      try {
        await rest.put(Routes.applicationGuildCommands(appId, devGuildId), { body: commands });
        console.log('Successfully registered application commands.');
      } catch (error) {
        console.error('Failed to register application commands:', error);
        sendWebhookAlert(`Failed to register commands: ${error.stack || error}`);
      }
    } else {
      const message = 'Missing appId, devGuildId, or token in config.js for command registration.';
      console.warn(message);
      sendWebhookAlert(message);
    }

    // Simple HTTP holder server
    const port = config.server?.port || 3000;
    http
      .createServer((_, res) => {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('Bot is running');
      })
      .listen(port, () => {
        console.log(`Holder server listening on port ${port}`);
      });
  }
};
