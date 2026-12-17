export default function rollDice(num_dice, die_size) {
  let total = 0;
  let rolls = [];
  for (let i = 0; i < num_dice; i++) {
    const roll = Math.floor(Math.random() * die_size) + 1;
    rolls.push(roll);
    total += roll;
  }
  return { total, rolls };
}

