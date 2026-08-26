const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('puntos')
    .setDescription('Muestra tus puntos y horas totales acumuladas')
    .addUserOption(option =>
      option.setName('usuario')
        .setDescription('Usuario para consultar (opcional)')
        .setRequired(false)
    ),

  async execute(interaction, stmts) {
    const targetUser = interaction.options.getUser('usuario') || interaction.user;
    const userId = targetUser.id;

    stmts.upsertUser.run(userId, targetUser.username);
    const data = stmts.getPoints.get(userId);

    if (!data) {
      return interaction.reply({ content: 'No se encontraron datos.', ephemeral: true });
    }

    const hours = Math.floor(data.total_minutes / 60);
    const minutes = data.total_minutes % 60;

    const embed = new EmbedBuilder()
      .setColor('#FFD700')
      .setTitle(`Puntos de ${targetUser.username}`)
      .setThumbnail(targetUser.displayAvatarURL())
      .addFields(
        { name: 'Puntos', value: `${data.points}`, inline: true },
        { name: 'Horas totales', value: `${hours}h ${minutes}m`, inline: true },
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
