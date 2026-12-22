import {
  ActionRowBuilder, ButtonBuilder, ButtonStyle,
  ModalBuilder, TextInputBuilder, TextInputStyle, MessageFlags,
} from 'discord.js';
import rollDice from './rollDice.js';
import { table } from './textFormatting.js';   // wherever your table() helper lives

const sum = a => a.reduce((x, y) => x + y, 0);
const val = e => sum(e.rolls);
const ADVANCES = { A: 6, B: 3, C: 0 };          // characteristic advances earned by each method
const nums = text => text.split(/[\s,]+/).filter(Boolean).map(Number);

// Reorder whole score entries so the dice travel with their value.
// Returns null if `wanted` isn't a rearrangement of the entries.
function permute(entries, wanted) {
  const pool = [...entries];
  const out = [];
  for (const n of wanted) {
    const idx = pool.findIndex(e => val(e) === n);
    if (idx === -1) return null;
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

export async function chooseCharacteristics(interaction, speciesMods, startMode) {
  const keys = Object.keys(speciesMods);                       // WS, BS, S, T, I, Agi, Dex, Int, WP, Fel
  const rollTen = () => keys.map(() => ({ rolls: rollDice(2, 10).rolls }));
  const state = startMode === 'choose'
    ? { stage: 'review', method: 'C', mode: 'points', scores: keys.map(() => ({ rolls: [10] })) }
    : { stage: 'rolled', method: 'A', mode: 'rolled', scores: rollTen() };

  const row = (...buttons) => new ActionRowBuilder().addComponents(
    buttons.map(([id, text, style = ButtonStyle.Secondary]) =>
      new ButtonBuilder().setCustomId(id).setLabel(text).setStyle(style)));

  function sheet() {
    const rolled = state.scores.map(val);
    return table(['', ...keys], [
      ['Roll', ...rolled],
      ['Species', ...keys.map(k => speciesMods[k])],
      ['Total', ...keys.map((k, i) => rolled[i] + speciesMods[k])],
    ], ' ');
  }

  const advText = n => n
    ? `you'll gain **${n}** characteristic advances to spend on your career's marked characteristics`
    : 'no characteristic advances';

  function render() {
    switch (state.stage) {
      case 'rolled':
        return {
          content: `**Your characteristic rolls**\n${sheet()}\n` +
            `**Keep** them (${advText(ADVANCES.A)}), **rearrange** them (${advText(ADVANCES.B)}), or **roll again** (${advText(ADVANCES.C)}).`,
          components: [row(['keepA', 'Keep', ButtonStyle.Success], ['arrange', 'Rearrange'], ['again', 'Roll again'])],
        };
      case 'cChoice':
        return {
          content: 'Roll ten new scores (and assign them as you like), or distribute 100 points yourself. No characteristic advances either way.',
          components: [row(['rollNew', 'Roll ten new scores', ButtonStyle.Primary], ['points', 'Distribute 100 points'])],
        };
      case 'review':
        return {
          content: `**Review your characteristics**\n${sheet()}\nIf you accept, ${advText(ADVANCES[state.method])}.`,
          components: [row(['accept', 'Accept', ButtonStyle.Success],
            ['edit', state.mode === 'points' ? 'Edit points' : 'Rearrange'])],
        };
    }
  }

  // Show a form and wait for it. Must be the FIRST response to the click. Returns null if dismissed.
  async function ask(i, id, title, inputs) {
    const modal = new ModalBuilder().setCustomId(id).setTitle(title).addComponents(
      inputs.map(({ key, label, value }) => new ActionRowBuilder().addComponents(
        new TextInputBuilder().setCustomId(key).setLabel(label)
          .setStyle(TextInputStyle.Short).setValue(String(value)).setRequired(true))));
    await i.showModal(modal);
    return i.awaitModalSubmit({
      time: 3 * 60_000,
      filter: m => m.user.id === i.user.id && m.customId === id,
    }).catch(() => null);
  }

  const reject = (submit, content) => submit.reply({ content, flags: MessageFlags.Ephemeral });

  async function edit(i) {
    if (state.mode === 'points') {
      const submit = await ask(i, 'points', 'Distribute 100 points', [
        { key: 'values', label: `${keys.join(' ')} (sum 100)`, value: state.scores.map(val).join(' ') },
      ]);
      if (!submit) return;
      const n = nums(submit.fields.getTextInputValue('values'));
      const ok = n.length === keys.length && n.every(x => Number.isInteger(x) && x >= 4 && x <= 16) && sum(n) === 100;
      if (!ok) return reject(submit, `Enter ${keys.length} whole numbers, each 4-16, totalling exactly 100 (yours total ${sum(n)}).`);
      state.scores = n.map(x => ({ rolls: [x] }));
      state.stage = 'review';
      return submit.update(render());
    }

    const submit = await ask(i, 'arrange', 'Assign your scores', [
      { key: 'values', label: `Order: ${keys.join(' ')}`, value: state.scores.map(val).join(' ') },
    ]);
    if (!submit) return;
    const n = nums(submit.fields.getTextInputValue('values'));
    const next = n.length === keys.length ? permute(state.scores, n) : null;
    if (!next) return reject(submit, `Use exactly your rolled values (${state.scores.map(val).join(', ')}), each once.`);
    state.scores = next;
    state.stage = 'review';
    return submit.update(render());
  }

  function buildResult() {
    return {
      method: state.method,
      baseStats: Object.fromEntries(keys.map((k, idx) => [k, val(state.scores[idx]) + speciesMods[k]])),
      baseStatsRolls: Object.fromEntries(keys.map((k, idx) => [k, state.scores[idx].rolls])),
      advances: ADVANCES[state.method],
    };
  }

  async function finish(i) {      // i is always a button click here, so update() is valid
    state.result = buildResult();
    await i.update({
      content: `**Characteristics set** (method ${state.method}, ${advText(state.result.advances)})\n${sheet()}`,
      components: [],
    });
    collector.stop('done');
  }

  // followUp, not editReply: the career picker's final message is already in the reply slot
  if(startMode == "random") return buildResult()
  const message = await interaction.followUp(render());
  const collector = message.createMessageComponentCollector({
    filter: i => i.user.id === interaction.user.id,
    time: 10 * 60_000,
  });

  return new Promise(resolve => {
    collector.on('collect', async i => {
      try {
        switch (i.customId) {
          case 'keepA':   state.method = 'A'; return await finish(i);
          case 'arrange': state.method = 'B'; state.mode = 'rolled'; return await edit(i);
          case 'again':   state.method = 'C'; state.stage = 'cChoice'; break;
          case 'rollNew': state.scores = rollTen(); state.mode = 'rolled'; state.stage = 'review'; break;
          case 'points':  state.scores = keys.map(() => ({ rolls: [10] })); state.mode = 'points'; state.stage = 'review'; break;
          case 'edit':    return await edit(i);
          case 'accept':  return await finish(i);
        }
        await i.update(render());
      } catch (err) {
        console.error(err);
        collector.stop('error');
      }
    });

    collector.on('end', async (_, reason) => {
      if (reason === 'done') return resolve(state.result);
      const text = reason === 'error' ? 'Something went wrong.' : 'Characteristic selection timed out.';
      await message.edit({ content: text, components: [] }).catch(() => {});
      resolve(null);
    });
  });
}