import rollDice from './rollDice.js';
import {lookup, rollOn, rollUniqueTalents, getSpeciesEntry, toKey} from './tables.js';
import {basicSkillsFromStats} from './skills.js';
import {getTrappings} from './trappings.js';
import { chooseCareer } from './chooseCareer.js';
import { chooseCharacteristics } from './chooseCharacteristics.js';

const firstNames = {
  human: ["Adhemar", "Anders", "Artur", "Beatrijs", "Clementia",
    "Detlev", "Erika", "Frauke", "Frederich", "Gerner", "Gertraud", "Haletha",
    "Heinrich", "Helga", "Henryk", "Irmina", "Jehanne", "Karl", "Kruger",
    "Lorelay", "Marieke", "Sebastien", "Sigfreda", "Talther", "Talunda", "Ulrich",
    "Ulrika", "Viola", "Walther", "Werther", "Willelma", "Wilryn", "Xaver"],
  halfling: ["Antinnerra (Anni)", "Augustus (Gus)",
    "Esmerelda (Esme)", "Ferdinand (Fred)", "Heironymus (Hiro)",
    "Maximilian (Max)", "Theodosius (Theo)", "Thomasina (Tina)",
    "Seralinadara (Lin)", "Valentina (Val)"],
  dwarf: ["Alaeric", "Bori", "Bardlin", "Belorn", "Ergrim",
    "Fenna", "Galazil (Golden Haired)", "Gnoldok (Wise Eyes)", "Grufbad",
    "Gottri", "Gudrin", "Kargrim", "Okri (Crafter)", "Thymbrin", "Ulfar"],
  high_elf: ["Aesdiaric", "Athsoranel", "Dorolmor", "Gilaniril",
    "Gythael", "Irandyl", "Linmarfin", "Milambir", "Morolric", "Toruviel"],
  wood_elf: ["Aesilanan", "Aesinal", "Dornilstra", "Farsorhan",
    "Gynferth", "Imilanhu", "Linthin", "Malmarstra", "Malriel", "Ullifinarha"],
};

const lastNames = {
  human: ["Augenlos", "Bauer", "Dunn", "Fleischer", "Lang", "Lauter", 
    "Meyer", "Müller", "Schmidt", "Schuster", "Stark"],
  halfling: ["Brandysnap", "Croop", "Greenthistle",
    "Fumbletoe", "Hamfist", "Lostpocket", "Lowhaven", "Rootbottom",
    "Stoutbarrel", "Thorncobble", "Willowpot"],
  dwarf: ["Alriksniz", "Alriksnev", "Anvilhalm", "Bardiniz",
    "Bardinev", "Gnoldoksniz", "Gnoldoksnev", "Goreksson", "Goreksdottir",
    "Gottrisson", "Gottrisdottir", "Gudrunsniz", "Gudrunsnev", "Okrisniz",
    "Okrisnev", "Orc-render", "Snorrisson", "Snorrisdottir", "Stoutbelly",
    "Sturnfast", "Ulfarsson", "Ulfarsdottir"],
  high_elf: [" Brighthand", " Echostrider", " Fallowhair", " Falconsinger",
    "Firebrow", " Goldenhair", " Iceblade", " Lightprow", " Silverspray",
    "Spellsign"],
  wood_elf: ["Barkdweller", "Boughshaker", "Birdcaller",
    "Greenwood", "Larksong", "Stagsinger", "Spiteflight", "Weavedancer",
    "Willowlimb", "Waspwend"],
};

const eyeColors = {
  human: ["Ice Blue", "Green", "Pale Blue", "Blue", "Pale Grey", "Grey",
    "Brown", "Hazel", "Dark Brown", "Black"],
  halfling: ["Light Grey", "Grey", "Pale Blue", "Blue", "Green", "Hazel",
    "Brown", "Copper", "Dark Brown"],
  dwarf: ["Coal", "Lead", "Steel", "Blue", "Earth Brown", "Bronze",
    "Hazel", "Green", "Copper", "Gold"],
  high_elf: ["Jet", "Amethyst", "Aquamarine", "Sapphire", "Turquoise", "Emerald", "Amber", "Copper", "Citrine", "Gold"],
  wood_elf: ["Ivory", "Charcoal", "Ivy Green", "Mossy Green", "Chestnut",
    "Dark Brown", "Tan", "Sandy Brown", "Violet"],
};

const hairColors = {
  human: ["White Blond", "Golden Blond", "Red Blond", "Golden",
    "Brown", "Light Brown", "Dark Brown", "Black", "Auburn", "Red", "Grey"],
  halfling: ["Grey", "Flaxen", "Russet", "Honey", "Chestnut", "Ginger",
    "Mustard", "Almond", "Chocolate", "Liquorice"],
  dwarf: ["White", "Grey", "Pale Blond", "Golden", "Copper", "Bronze",
    "Brown", "Dark Brown", "Reddish Brown", "Black"],
  high_elf: ["Silver", "White", "Pale Blond", "Blond", "Yellow Blond",
    "Copper Blond", "Red Blond", "Auburn", "Red", "Black"],
  wood_elf: ["Birch Silver", "Ash Blond", "Rose Gold", "Honey Blond",
    "Brown", "Mahogany Brown", "Dark Brown", "Sienna", "Ebony", "Blue-Black"],
}

const ageData = {
  human: {base: 14, roll: rollDice(2, 10)},
  halfling: {base: 15, roll: rollDice(5, 10)},
  dwarf: {base: 15, roll: rollDice(10, 10)},
  high_elf: {base: 130, roll: rollDice(10, 10)},
  wood_elf: {base: 30, roll: rollDice(10, 10)},
}

const heightData = {
  human: {base: 57, roll: rollDice(2, 10)},
  halfling: {base: 37, roll: rollDice(1, 10)},
  dwarf: {base: 51, roll: rollDice(1, 10)},
  high_elf: {base: 71, roll: rollDice(1, 10)},
  wood_elf: {base: 71, roll: rollDice(1, 10)},
}

const racialSkills = {
  human: {
    skills: baseStats => [
      { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 }
    ],
  },
  halfling: {
    skills: baseStats => [
      { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 },
      { name: "Language (Haffennaff)", characteristic: "Int", value: baseStats.Int+30 }
    ],
  },
  dwarf: {
    skills: baseStats => [
      { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 },
      { name: "Language (Khazalid)", characteristic: "Int", value: baseStats.Int+30 }
    ],
  },
  high_elf: {
    skills: baseStats => [
      { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 },
      { name: "Language (Elthárin)", characteristic: "Int", value: baseStats.Int+30 }
    ],
  },
  wood_elf: {
    skills: baseStats => [
      { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 },
      { name: "Language (Elthárin)", characteristic: "Int", value: baseStats.Int+30 }
    ],
  }
}

const racialSkillString = {
  human: "Add one Advance (+5) to any five of the following Skills: Animal Care, Charm, Cool, Evaluate, Gossip, Haggle, Language(Bretonnian), Language (Wastelander), Leadership, Lore(Reikland), Melee (Basic), Ranged (Bow).\n",
  halfling: "Add one Advance (+5) to any five of the following Skills: Charm, Consume Alcohol, Dodge, Gamble, Haggle, Intuition, Lore (Reikland), Perception, Sleight of Hand, Stealth (Any), Trade (Cook).\n",
  dwarf: "Add one Advance (+5) to any five of the following Skills: Consume Alcohol, Cool, Endurance, Entertain (Storytelling), Evaluate, Intimidate, Lore (Dwarfs), Lore (Geology), Lore (Metallurgy), Melee (Basic), Trade (Any One).\n",
  high_elf: "Add one Advance (+5) to any five of the following Skills: Cool, Entertain (Sing), Evaluate, Leadership, Melee (Basic), Navigation, Perception, Play (Any One), Ranged (Bow), Sail, Swim.\n",
  wood_elf: "Add one Advance (+5) to any five of the following Skills: Athletics, Climb, Endurance, Entertain (Sing), Intimidate, Melee (Basic), Outdoor Survival, Perception, Ranged (Bow), Stealth (Rural), Track.\n",
}

const racialTalents = {
  human: [
    'Doomed',
    ...rollUniqueTalents(4, ['Doomed']),
  ],
  halfling: [
    'Acute Sense (Taste)', 
    'Night Vision',
    'Resistant (Chaos)',
    ...rollUniqueTalents(2, ['Acute Sense (Taste), Night Vision, Resistant (Chaos)']),
  ],
  dwarf: [
    'Magic Resistance', 
    'Night Vision', 
    'Read/Write OR Relentless', 
    'Resolute OR Strong-minded', 
    'Sturdy'
  ],
  high_elf: [
    'Acute Sense (Sight)',
    'Coolheaded or Savvy', 
    'Night Vision', 
    'Second Sight or Sixth Sense', 
    'Read/Write'
  ],
  wood_elf: [
    'Acute Sense (Sight)',
    'Hardy or Second Sight', 
    'Night Vision', 
    'Read/Write or Very Resilient', 
    'Rover',
  ],
}

export async function createCharacter(race, careerChoice, characteristicChoice, interaction) {
  // Resolve "random" to a species name using the d100 table, so the odds match the book
  const species = race === 'random'
    ? toKey(rollOn('species').result.species)
    : toKey(race);

  if (!Object.hasOwn(firstNames, species)) {
    throw new Error(`Unknown race: ${race}`);
  }


  const speciesEntry = getSpeciesEntry(species); 

  console.log(species)
  console.log(speciesEntry)


  const firstName = firstNames[species][Math.floor(Math.random() * firstNames[species].length)];
  const lastName = lastNames[species][Math.floor(Math.random() * lastNames[species].length)];
  const name = `${firstName} ${lastName}`;
  
  const ageRoll = ageData[species].roll;
  const age = ageData[species].base + ageRoll.total; 
  const heightRoll = heightData[species].roll;
  const heightRaw = heightData[species].base + heightRoll.total;
  const heightFormatted = `${Math.floor(heightRaw / 12)}' ${heightRaw % 12}"`;
  const eyeColor = eyeColors[species][Math.floor(Math.random() * eyeColors[species].length)];
  const hairColor = hairColors[species][Math.floor(Math.random() * hairColors[species].length)];
  
  let career; 
  if (careerChoice === 'random') { 
    career = rollOn(`careers_${speciesEntry.species.toLowerCase().replace(' ', '_')}`).result
    career.extraTrappings = 2
  }
  else if (careerChoice === 'choose') { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase().replace(' ', '_')}`), {stage: 'pickClass'} }
  else { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase().replace(' ', '_')}`) }
  
  console.log(career);
  
  const careerClass = career.careerClass
  const careerExtraTrappings = career.extraTrappings
  
  const stats = await chooseCharacteristics(interaction, speciesEntry.base_stats, characteristicChoice);
  if (!stats) return null;
  const { method, baseStats, baseStatsRolls, advances  } = stats;

  const baseSkills = basicSkillsFromStats(baseStats);
  const skills = [...baseSkills, ...racialSkills[species].skills(baseStats)];

  const talents = [
    ...racialTalents[species]
  ];

  const fate = speciesEntry.fate
  const fortune = speciesEntry.fortune
  const movement = speciesEntry.movement

  const trappings = [...getTrappings(careerClass), "Career first level trappings"];

  const fateBonus = ((race==='random') && career.extraTrappings==2 && advances==6)

  const extraTrappingsString = careerExtraTrappings ? ` Add ${career.extraTrappings} trappings from your careers 2nd level and check off that many boxes on the career advancement tracker.\n` : "";
  const extraCharacteristicString = advances ? `Distribute ${advances} advances amongst your careers starting characteristics.\n` : ""; 
  const fatebonusString = fateBonus ? `Your character received 1 extra fate for accepting the random species, career and characteristics.\n` : ""
  const careerSkillString = "Assign 8 Advances (up to 3 max per skill) among the Skills available in your Career's first level.\n"
  const careerTalentString =   "Choose a Talent from the first level of your Career and add it to your Character Sheet.\n"
  const careerTrappingString =   "Add all the trappings from your career's first level.\n"

  const pending = extraCharacteristicString +
    racialSkillString[species] +
    careerSkillString +
    careerTalentString + 
    careerTrappingString +
    extraTrappingsString +
    fatebonusString

  return {
    name: name,
    species: speciesEntry.species,
    career: career.career,
    careerClass: careerClass,
    age: age,
    ageRolls: ageRoll.rolls,
    height: heightFormatted,
    heightRolls: heightRoll.rolls,
    eyeColor: eyeColor,
    hairColor: hairColor,
    baseStats: baseStats,
    baseStatsRolls: baseStatsRolls,
    talents: talents,
    skills: skills,
    trappings: trappings,
    fate: fate + fateBonus,
    fortune: fortune,
    movement: movement,
    pending: pending,
  };
}
