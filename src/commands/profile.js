const { SlashCommandBuilder } = require('discord.js');
const { upsertUser, getUser } = require('../database');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('Save and show a simple user profile from the database'),
  async execute(interaction) {
    const db = interaction.client.db;
    upsertUser(db, { id: interaction.user.id, tag: interaction.user.tag });

    const user = getUser(db, interaction.user.id);

    if (!user) {
      await interaction.reply({
        content: 'Could not load your profile. Please try again.',
        ephemeral: true
      });
      return;
    }

    await interaction.reply({
      content: `Your profile:\nID: \`${user.id}\`\nTag: **${user.tag}**\nCreated at: ${user.created_at}`,
      ephemeral: true
    });
  }
};
