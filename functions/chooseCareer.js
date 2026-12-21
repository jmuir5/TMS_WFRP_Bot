import { ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } from 'discord.js';
import { rollOn, listResults } from './tables.js';

export async function chooseCareer(interaction, tableName, initState = {stage: 'start'}) {
  const all = listResults(tableName);
  const classes = [...new Set(all.map(r => r.careerClass))];
  const roll = () => rollOn(tableName);                  // { roll, result }
  const label = r => `**${r.career}** (${r.careerClass})`;

  const row = (...buttons) => new ActionRowBuilder().addComponents(
    buttons.map(([id, text, style = ButtonStyle.Secondary]) =>
      new ButtonBuilder().setCustomId(id).setLabel(text).setStyle(style)));

  const menu = (id, placeholder, options) => new ActionRowBuilder().addComponents(
    new StringSelectMenuBuilder().setCustomId(id).setPlaceholder(placeholder)
      .addOptions(options.map(o => ({ label: o, value: o }))));

  const state = { ...initState };

  function render() {
    switch (state.stage) {
      case 'start':
        return {
          content: 'How do you want to pick your career?',
          components: [row(['roll', 'Roll for it', ButtonStyle.Primary], ['choose', 'Choose one'])],
        };
      case 'first':
        return {
          content: `You rolled ${label(state.first.result)} (${state.first.roll}).\nKeep it for **2 extra trappings**, or reject it and roll twice more.`,
          components: [row(['keep', 'Keep', ButtonStyle.Success], ['reject', 'Reject'])],
        };
      case 'three':
        return {
          content: 'Pick one for **1 extra trapping**, or reject all three:\n' +
            state.options.map((r, i) => `${i + 1}. ${label(r)}`).join('\n'),
          components: [row(
            ...state.options.map((r, i) => [`pick${i}`, `${i + 1}. ${r.career}`, ButtonStyle.Primary]),
            ['rejectAll', 'Reject all'],
          )],
        };
      case 'free':
        return {
          content: `You rolled ${label(state.current)}. No extra trappings from here on.`,
          components: [row(['accept', 'Accept', ButtonStyle.Success], ['reroll', 'Roll again'], ['choose', 'Choose instead'])],
        };
      case 'pickClass':
        return { content: 'Choose a class:', components: [menu('class', 'Class', classes)] };
      case 'pickCareer':
        return {
          content: `Choose a career in ${state.careerClass}:`,
          components: [menu('career', 'Career', all.filter(r => r.careerClass === state.careerClass).map(r => r.career))],
        };
    }
  }

  // The interaction must already be deferred or replied to
  const message = await interaction.editReply(render());

  return new Promise(resolve => {
    const collector = message.createMessageComponentCollector({
      filter: i => i.user.id === interaction.user.id,   // only the person who ran the command
      time: 60 * 60_000,
    });

    const finish = async (i, r, extraTrappings) => {
      state.result = { career: r.career, careerClass: r.careerClass, extraTrappings };
      await i.update({ content: `Career chosen: ${label(r)}`, components: [] });
      collector.stop('done');
    };

    collector.on('collect', async i => {
      const id = i.customId;
      const pick = /^pick(\d)$/.exec(id);

      if (id === 'roll')         { state.first = roll(); state.stage = 'first'; }
      else if (id === 'keep')    return finish(i, state.first.result, 2);
      else if (id === 'reject')  { state.options = [state.first.result, roll().result, roll().result]; state.stage = 'three'; }
      else if (pick)             return finish(i, state.options[Number(pick[1])], 1);
      else if (id === 'rejectAll') { state.current = roll().result; state.stage = 'free'; }
      else if (id === 'reroll')  { state.current = roll().result; }
      else if (id === 'accept')  return finish(i, state.current, 0);
      else if (id === 'choose')  { state.stage = 'pickClass'; }
      else if (id === 'class')   { state.careerClass = i.values[0]; state.stage = 'pickCareer'; }
      else if (id === 'career')  return finish(i, all.find(r => r.careerClass === state.careerClass && r.career === i.values[0]), 0);

      await i.update(render());
    });

    collector.on('end', async (_, reason) => {
      if (reason === 'done') return resolve(state.result);
      await interaction.editReply({ content: 'Career selection timed out.', components: [] }).catch(() => {});
      resolve(null);
    });
  });
}