import basicSkills from '../data/basicSkills.json' with { type: 'json' };
import advancedSkills from '../data/basicSkills.json' with { type: 'json' };

const STAT_KEYS = ['WS', 'BS', 'S', 'T', 'I', 'Agi', 'Dex', 'Int', 'WP', 'Fel'];

// Fail at startup if a skill names a characteristic that doesn't exist (typos like "Ag")
for (const { name, characteristic } of basicSkills) {
  if (!STAT_KEYS.includes(characteristic)) {
    throw new Error(`Skill "${name}" uses unknown characteristic "${characteristic}"`);
  }
}

export function basicSkillsFromStats(stats, advances = {}) {
  return basicSkills.map(({ name, characteristic }) => ({
    name,
    characteristic,
    value: stats[characteristic] + (advances[name] ?? 0),
  }));
}