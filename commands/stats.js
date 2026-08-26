const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Muestra estadisticas generales del servidor'),

  async execute(interaction, stmts) {
    const allUsers = stmts.getUserAll.all();
    const totalUsers = allUsers.length;
    const totalMinutes = allUsers.reduce((sum, u) => sum + u.total_minutes, 0);
    const totalPoints = allUsers.reduce((sum, u) => sum + u.points, 0);

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    const embed = new EmbedBuilder()
      .setColor('#32CD32')
      .setTitle('Estadisticas del Servidor')
      .addFields(
        { name: 'Usuarios registrados', value: `${totalUsers}`, inline: true },
        { name: 'Horas totales', value: `${hours}h ${minutes}m`, inline: true },
        { name: 'Puntos totales', value: `${totalPoints}`, inline: true },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
