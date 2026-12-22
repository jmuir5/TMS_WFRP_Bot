import path from 'node:path';
import {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  entersState,
  AudioPlayerStatus,
  VoiceConnectionStatus,
  generateDependencyReport,
} from '@discordjs/voice';
import { 
  Client, 
  GatewayIntentBits, 
  REST, 
  Routes, 
  SlashCommandBuilder, 
  PermissionFlagsBits, 
  InteractionContextType, 
  MessageFlags,
  EmbedBuilder 
} from 'discord.js';
//import fs from 'node:fs';
import { createCharacter } from './functions/createCharacter.js';
import { characteristicsTable, skillsTable } from './functions/textFormatting.js';
import { getCareerClass } from './functions/tables.js';

const CONFIG_PATH = './groups.json';
const CLIP_PATH = path.join(import.meta.dirname, 'audio', 'TMS_theme.mp3');

const commands = [
  new SlashCommandBuilder()
  .setName('themesong')
  .setDescription('Play the theme song')
  .setContexts(InteractionContextType.Guild), 
  new SlashCommandBuilder()
  .setName('createcharacter')
  .setDescription('Create a new character')
  .addStringOption(option =>
    option.setName('race').setDescription('The race of the character to create').addChoices(
      { name: 'Human', value: 'human' },
      { name: 'Halfling', value: 'halfling' },
      { name: 'Dwarf', value: 'dwarf' },
      { name: 'High Elf', value: 'high_elf' },
      { name: 'Wood Elf', value: 'wood_elf' },
      { name: 'Random', value: 'random' }
    )
  )
  .addStringOption(option =>
    option.setName('career_method').setDescription('How do you want to choose the career?').addChoices(
      { name: 'Normal - roll, then keep or reject for trappings', value: 'normal' },
      { name: 'Fast Random - roll once and keep', value: 'random' },
      { name: 'Choose - pick your own career', value: 'choose' }
    )
  )
  .addStringOption(option =>
    option.setName('characteristic_method').setDescription('How do you want to choose the characteristics?').addChoices(
      { name: 'Normal - roll, then rearrange or re-roll for different charactaristic bonuses', value: 'normal' },
      { name: 'Fast Random - roll once and keep', value: 'random' },
      { name: 'Choose - point buy', value: 'choose' }
    )
  )
  .setContexts(InteractionContextType.Guild), 
].map(c => c.toJSON());

// Register commands to your test server (updates instantly)
const rest = new REST().setToken(process.env.DISCORD_TOKEN);
await rest.put(
  Routes.applicationCommands(process.env.CLIENT_ID, ),
  { body: commands },
);
const client = new Client({ intents: [GatewayIntentBits.Guilds,GatewayIntentBits.GuildVoiceStates] });
//console.log(generateDependencyReport());
client.once('clientReady', c => console.log(`Logged in as ${c.user.tag}`));

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  try {
    if (interaction.commandName === 'themesong') {
      const channel = interaction.member.voice.channel;
      if (!channel) {
        return interaction.reply({ content: 'Join a voice channel first.', flags: MessageFlags.Ephemeral });
      }

      await interaction.reply({ content: 'Playing!', flags: MessageFlags.Ephemeral });

      const connection = joinVoiceChannel({
        channelId: channel.id,
        guildId: channel.guild.id,
        adapterCreator: channel.guild.voiceAdapterCreator,
      });
      connection.on('stateChange', (oldState, newState) => {
        console.log(`Voice: ${oldState.status} -> ${newState.status}`);
      });

      try {
        await entersState(connection, VoiceConnectionStatus.Ready, 10_000);

        const player = createAudioPlayer();
        connection.subscribe(player);
        player.play(createAudioResource(CLIP_PATH));

        player.once(AudioPlayerStatus.Idle, () => connection.destroy());
        player.once('error', err => {
          console.error(err);
          connection.destroy();
        });
      } catch (err) {
        console.error(err);
        connection.destroy();
      }
    }
    if (interaction.commandName === 'createcharacter') {
      await interaction.deferReply();
      const race = interaction.options.getString('race') ?? 'random';
      const careerChoice = interaction.options.getString('career_method') ?? 'normal'; 
      const characteristicChoice = interaction.options.getString('characteristic_method') ?? 'normal'; 
    
      const character = await createCharacter(race, careerChoice, characteristicChoice, interaction);
      console.log(character)

      const keys = Object.keys(character.baseStats);
      const statsTable = characteristicsTable(character);
      const embed = new EmbedBuilder()
        .setTitle(`${character.name} (${character.species})`)
        .addFields(
          { name: 'Career', value: `${character.career} (${character.careerClass})` },
          { name: 'Age', value: `${character.age} (rolled ${character.ageRolls.join(', ')})` },
          { name: 'Height', value: `${character.height} (rolled ${character.heightRolls.join(', ')})` },
          { name: 'Eye Color', value: character.eyeColor },
          { name: 'Hair Color', value: character.hairColor },
          { name: 'Stats', value: statsTable },
          { name: 'Skills', value: skillsTable(character.skills, 2) },
          { name: 'Talents', value: character.talents.join(', ') },
          { name: 'Trappings', value: character.trappings.join(', ') },
          { name: 'Fate', value: `${character.fate}` },
          { name: 'Fortune', value: `${character.fortune}` },
          { name: 'Movement', value: `${character.movement}` },
          { name: 'Pending', value: `${character.pending}`}
        );
      await interaction.followUp({ embeds: [embed] });
    }

  
   
    //baseStatsRolls: baseStatsRolls,
    

  } catch (err) {
    console.error(err);
    const msg = { content: 'Something went wrong running that command.', flags: MessageFlags.Ephemeral };
    if (interaction.deferred || interaction.replied) {
      await interaction.followUp(msg).catch(() => {});
    } else {
      await interaction.reply(msg).catch(() => {});
    }
  }

});

client.login(process.env.DISCORD_TOKEN);