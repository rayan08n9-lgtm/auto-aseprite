const { Events } = require('discord.js');
const { sendWebhookAlert } = require('../utils/webhook');

module.exports = {
  name: Events.InteractionCreate,
  once: false,
  async execute(interaction) {
    if (!interaction.isChatInputCommand()) return;

    const command = interaction.client.commands.get(interaction.commandName);
    if (!command) {
      console.warn(`No command found for ${interaction.commandName}`);
      return;
    }

    try {
      await command.execute(interaction);
    } catch (error) {
      console.error(error);
      sendWebhookAlert(`Command error (${interaction.commandName}): ${error.stack || error}`);

      if (interaction.replied || interaction.deferred) {
        await interaction.followUp({
          content: 'There was an error while executing this command.',
          ephemeral: true
        });
      } else {
        await interaction.reply({
          content: 'There was an error while executing this command.',
          ephemeral: true
        });
      }
    }
  }
};
