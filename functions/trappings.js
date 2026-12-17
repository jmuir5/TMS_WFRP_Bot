import trappings from '../data/trappings.json' with { type: 'json' };

const trappingsByClass = new Map(
  trappings.classes.map(c => [c.class.toLowerCase(), c.trappings])
);

function rollQuantity(q) {
  if (q === undefined) return 1;
  const match = /^(\d+)d(\d+)$/i.exec(q);          // "1d10" -> roll it
  if (!match) return Number(q);                     // "2" -> fixed number
  const [count, sides] = [Number(match[1]), Number(match[2])];
  let total = 0;
  for (let i = 0; i < count; i++) total += Math.floor(Math.random() * sides) + 1;
  return total;
}

function formatItem(item) {
  const qty = rollQuantity(item.quantity);
  let text = qty > 1 ? `${qty}× ${item.name}` : item.name;
  if (item.contains?.length) {
    text += ` (${item.contains.map(formatItem).join(', ')})`;
  }
  return text;
}

export function getTrappings(className) {
  const extra = trappingsByClass.get(className.toLowerCase());
  if (!extra) throw new Error(`Unknown class: ${className}`);
  return [...trappings.everyone, ...extra].map(formatItem);
}