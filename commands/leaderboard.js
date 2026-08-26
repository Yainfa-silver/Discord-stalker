const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('Muestra el ranking de usuarios con mas puntos')
    .addIntegerOption(option =>
      option.setName('limite')
        .setDescription('Numero de usuarios a mostrar (max 25)')
        .setRequired(false)
    ),

  async execute(interaction, stmts) {
    const limit = Math.min(interaction.options.getInteger('limite') || 10, 25);
    const users = stmts.getLeaderboard.all(limit);

    if (users.length === 0) {
      return interaction.reply({ content: 'No hay datos todavia.', ephemeral: true });
    }

    const medals = ['[1]', '[2]', '[3]'];

    const leaderboard = users.map((user, index) => {
      const hours = Math.floor(user.total_minutes / 60);
      const minutes = user.total_minutes % 60;
      const prefix = index < 3 ? medals[index] : `[#${index + 1}]`;
      return `${prefix} **${user.username}** - ${user.points} puntos (${hours}h ${minutes}m)`;
    }).join('\n');

    const embed = new EmbedBuilder()
      .setColor('#FF4500')
      .setTitle('Leaderboard - Top Usuarios')
      .setDescription(leaderboard)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
