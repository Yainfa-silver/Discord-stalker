const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('horas')
    .setDescription('Muestra tus horas totales de conexion')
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
      .setColor('#00BFFF')
      .setTitle(`Horas de ${targetUser.username}`)
      .setThumbnail(targetUser.displayAvatarURL())
      .setDescription(
        `**${hours}** horas y **${minutes}** minutos en canales de voz.\n` +
        `Eso equivale a **${data.points}** puntos.`
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
