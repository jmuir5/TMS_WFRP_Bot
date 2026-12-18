import rollDice from './rollDice.js';
import {lookup, rollOn, rollUniqueTalents} from './tables.js';
import {basicSkillsFromStats} from './skills.js';
import {getTrappings} from './trappings.js';

const speciesRollers = {
  human: createHuman,
  halfling: createHalfling,
  dwarf: createDwarf,
  high_elf: createHighElf,
  wood_elf: createWoodElf,
};

export function createCharacter(race){
  const key = race.toLowerCase();

  // Resolve "random" to a species name using the d100 table, so the odds match the book
  const species = key === 'random'
    ? rollOn('species').result.species.toLowerCase()
    : key;

  if (!Object.hasOwn(speciesRollers, species)) {
    throw new Error(`Unknown race: ${race}`);
  }

  const character = speciesRollers[species]();

  return character;
}

function createHuman() {
  const firstNames = ["Adhemar", "Anders", "Artur", "Beatrijs", "Clementia",
    "Detlev", "Erika", "Frauke", "Frederich", "Gerner", "Gertraud", "Haletha",
    "Heinrich", "Helga", "Henryk", "Irmina", "Jehanne", "Karl", "Kruger",
    "Lorelay", "Marieke", "Sebastien", "Sigfreda", "Talther", "Talunda", "Ulrich",
    "Ulrika", "Viola", "Walther", "Werther", "Willelma", "Wilryn", "Xaver"];
  const lastNames = ["Augenlos", "Bauer", "Dunn", "Fleischer", "Lang", "Lauter", 
    "Meyer", "Müller", "Schmidt", "Schuster", "Stark"];
  const eyeColors = ["Ice Blue", "Green", "Pale Blue", "Blue", "Pale Grey", "Grey",
    "Brown", "Hazel", "Dark Brown", "Black"];
  const hairColors = ["White Blond", "Golden Blond", "Red Blond", "Golden",
    "Brown", "Light Brown", "Dark Brown", "Black", "Auburn", "Red", "Grey"];

  const speciesEntry = lookup('species', 1); 

  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const name = `${firstName} ${lastName}`;
  
  const ageRoll = rollDice(2, 10);
  const age = 14+ageRoll.total; 
  const heightRoll = rollDice(2, 10);
  const heightRaw = 57+heightRoll.total;
  const heightFormatted = `${Math.floor(heightRaw / 12)}' ${heightRaw % 12}"`;
  const eyeColor = eyeColors[Math.floor(Math.random() * eyeColors.length)];
  const hairColor = hairColors[Math.floor(Math.random() * hairColors.length)];
  
  const baseStats = { ...speciesEntry.base_stats };
  const baseStatsRolls = {};
  for (const stat in baseStats) {
    const statRoll = rollDice(2, 10);
    baseStatsRolls[stat] = statRoll.rolls;
    baseStats[stat] += statRoll.total;
  }
  const baseSkills = basicSkillsFromStats(baseStats);
  const skills = [...baseSkills, { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 }];

  const talents = [
    'Doomed',
    ...rollUniqueTalents(4, ['Doomed']),
  ];

  const fate = 4
  const fortune = 3
  const movement = 4

  const career = rollOn('careers_human').result
  const careerClass = career.careerClass

  const trappings = [...getTrappings(careerClass), "career First level trappings"];

  const pending = "Add one Advance (+5) to any five of the following Skills: Animal Care, Charm, Cool, Evaluate, " +
  "Gossip, Haggle, Language(Bretonnian), Language (Wastelander), Leadership, Lore(Reikland), Melee (Basic), Ranged (Bow)"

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
    fate: fate,
    fortune: fortune,
    movement: movement,
    pending: pending,
  };
}

function createHalfling(){
  const firstNames = ["Antinnerra (Anni)", "Augustus (Gus)",
    "Esmerelda (Esme)", "Ferdinand (Fred)", "Heironymus (Hiro)",
    "Maximilian (Max)", "Theodosius (Theo)", "Thomasina (Tina)",
    "Seralinadara (Lin)", "Valentina (Val)"];
  const lastNames = ["Brandysnap", "Croop", "Greenthistle",
    "Fumbletoe", "Hamfist", "Lostpocket", "Lowhaven", "Rootbottom",
    "Stoutbarrel", "Thorncobble", "Willowpot"];
  const eyeColors = ["Light Grey", "Grey", "Pale Blue", "Blue", "Green", "Hazel",
    "Brown", "Copper", "Dark Brown"];
  const hairColors = ["Grey", "Flaxen", "Russet", "Honey", "Chestnut", "Ginger",
    "Mustard", "Almond", "Chocolate", "Liquorice"];

  const speciesEntry = lookup('species', 91); 

  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const name = `${firstName} ${lastName}`;
  
  const ageRoll = rollDice(5, 10);
  const age = 15+ageRoll.total; 
  const heightRoll = rollDice(1, 10);
  const heightRaw = 37+heightRoll.total;
  const heightFormatted = `${Math.floor(heightRaw / 12)}' ${heightRaw % 12}"`;
  const eyeColor = eyeColors[Math.floor(Math.random() * eyeColors.length)];
  const hairColor = hairColors[Math.floor(Math.random() * hairColors.length)];
  
  const baseStats = { ...speciesEntry.base_stats };
  const baseStatsRolls = {};
  for (const stat in baseStats) {
    const statRoll = rollDice(2, 10);
    baseStatsRolls[stat] = statRoll.rolls;
    baseStats[stat] += statRoll.total;
  }
  const baseSkills = basicSkillsFromStats(baseStats);
  const skills = [...baseSkills, { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 }, { name: "Language (Haffennaff)", characteristic: "Int", value: baseStats.Int+30 }];

  const talents = [
    'Acute Sense (Taste)', 
    'Night Vision',
    'Resistant (Chaos)',
    ...rollUniqueTalents(2, ['Acute Sense (Taste), Night Vision, Resistant (Chaos)']),
  ];

  const fate = 2
  const fortune = 3
  const movement = 3

  const career = rollOn('careers_halfling').result
  const careerClass = career.careerClass

  const trappings = [...getTrappings(careerClass), "career First level trappings"];
  
  const pending = "Add one Advance (+5) to any five of the following Skills: Charm, Consume Alcohol, Dodge, Gamble, Haggle, Intuition," + 
  "Lore (Reikland), Perception, Sleight of Hand, Stealth (Any), Trade (Cook)"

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
    fate: fate,
    fortune: fortune,
    movement: movement,
    pending: pending,
  };
}

function createDwarf(){
  const firstNames = ["Alaeric", "Bori", "Bardlin", "Belorn", "Ergrim",
    "Fenna", "Galazil (Golden Haired)", "Gnoldok (Wise Eyes)", "Grufbad",
    "Gottri", "Gudrin", "Kargrim", "Okri (Crafter)", "Thymbrin", "Ulfar"];
  const lastNames = ["Alriksniz", "Alriksnev", "Anvilhalm", "Bardiniz",
    "Bardinev", "Gnoldoksniz", "Gnoldoksnev", "Goreksson", "Goreksdottir",
    "Gottrisson", "Gottrisdottir", "Gudrunsniz", "Gudrunsnev", "Okrisniz",
    "Okrisnev", "Orc-render", "Snorrisson", "Snorrisdottir", "Stoutbelly",
    "Sturnfast", "Ulfarsson", "Ulfarsdottir"];
  const eyeColors = ["Coal", "Lead", "Steel", "Blue", "Earth Brown", "Bronze",
    "Hazel", "Green", "Copper", "Gold"];
  const hairColors = ["White", "Grey", "Pale Blond", "Golden", "Copper", "Bronze",
    "Brown", "Dark Brown", "Reddish Brown", "Black"];

  const speciesEntry = lookup('species', 98); // Humans are always the first entry in the species table

  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const name = `${firstName} ${lastName}`;
  
  const ageRoll = rollDice(10, 10);
  const age = 15+ageRoll.total; 
  const heightRoll = rollDice(1, 10);
  const heightRaw = 51+heightRoll.total;
  const heightFormatted = `${Math.floor(heightRaw / 12)}' ${heightRaw % 12}"`;
  const eyeColor = eyeColors[Math.floor(Math.random() * eyeColors.length)];
  const hairColor = hairColors[Math.floor(Math.random() * hairColors.length)];
  
  const baseStats = { ...speciesEntry.base_stats };
  const baseStatsRolls = {};
  for (const stat in baseStats) {
    const statRoll = rollDice(2, 10);
    baseStatsRolls[stat] = statRoll.rolls;
    baseStats[stat] += statRoll.total;
  }
  const baseSkills = basicSkillsFromStats(baseStats);
  const skills = [...baseSkills, 
    { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 },
    { name: "Language (Khazalid)", characteristic: "Int", value: baseStats.Int+30 }
];

  const talents = [
    'Magic Resistance', 
    'Night Vision', 
    'Read/Write OR Relentless', 
    'Resolute OR Strong-minded', 
    'Sturdy'
  ];

  const fate = 2
  const fortune = 2
  const movement = 3

  const career = rollOn('careers_dwarf').result
  const careerClass = career.careerClass

  const trappings = [...getTrappings(careerClass), "career First level trappings"];

  const pending = "Add one Advance (+5) to any five of the following Skills: Consume Alcohol, Cool, Endurance, " +
  "Entertain (Storytelling), Evaluate, Intimidate, Lore (Dwarfs), Lore (Geology), " +
  "Lore (Metallurgy), Melee (Basic), Trade (Any One)\n"+
  "Chose between Talent options: Read/Write OR Relentless, Resolute OR Strong-minded"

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
    fate: fate,
    fortune: fortune,
    movement: movement,
    pending: pending,
  };
}

function createHighElf(){
  const firstNames = ["Aesdiaric", "Athsoranel", "Dorolmor", "Gilaniril",
    "Gythael", "Irandyl", "Linmarfin", "Milambir", "Morolric", "Toruviel"];
  const lastNames = [" Brighthand", " Echostrider", " Fallowhair", " Falconsinger",
    "Firebrow", " Goldenhair", " Iceblade", " Lightprow", " Silverspray",
    "Spellsign"];
  const eyeColors = ["Jet", "Amethyst", "Aquamarine", "Sapphire", "Turquoise", "Emerald", "Amber", "Copper", "Citrine", "Gold"];
  const hairColors = ["Silver", "White", "Pale Blond", "Blond", "Yellow Blond",
    "Copper Blond", "Red Blond", "Auburn", "Red", "Black"];

  const speciesEntry = lookup('species', 99); 

  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const name = `${firstName} ${lastName}`;
  
  const ageRoll = rollDice(10, 10);
  const age = 130+ageRoll.total; 
  const heightRoll = rollDice(1, 10);
  const heightRaw = 71+heightRoll.total;
  const heightFormatted = `${Math.floor(heightRaw / 12)}' ${heightRaw % 12}"`;
  const eyeColor = eyeColors[Math.floor(Math.random() * eyeColors.length)];
  const hairColor = hairColors[Math.floor(Math.random() * hairColors.length)];
  
  const baseStats = { ...speciesEntry.base_stats };
  const baseStatsRolls = {};
  for (const stat in baseStats) {
    const statRoll = rollDice(2, 10);
    baseStatsRolls[stat] = statRoll.rolls;
    baseStats[stat] += statRoll.total;
  }
  const baseSkills = basicSkillsFromStats(baseStats);
  const skills = [...baseSkills, 
    { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 },
    { name: "Language (Elthárin)", characteristic: "Int", value: baseStats.Int+30 }
];
  const talents = [
    'Acute Sense (Sight)',
    'Coolheaded or Savvy', 
    'Night Vision', 
    'Second Sight or Sixth Sense', 
    'Read/Write'
  ];

  const fate = 1
  const fortune = 2
  const movement = 5

  const career = rollOn('careers_elf_high').result
  const careerClass = career.careerClass

  const trappings = [...getTrappings(careerClass), "career First level trappings"];

  const pending = "Add one Advance (+5) to any five of the following Skills: Cool, Entertain (Sing), Evaluate, Leadership, " +
    "Melee (Basic), Navigation, Perception, Play (Any One), Ranged (Bow), Sail, Swim" 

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
    fate: fate,
    fortune: fortune,
    movement: movement,
    pending: pending,
  };
}

function createWoodElf(){
  const firstNames = ["Aesilanan", "Aesinal", "Dornilstra", "Farsorhan",
    "Gynferth", "Imilanhu", "Linthin", "Malmarstra", "Malriel", "Ullifinarha"];
  const lastNames = ["Barkdweller", "Boughshaker", "Birdcaller",
    "Greenwood", "Larksong", "Stagsinger", "Spiteflight", "Weavedancer",
    "Willowlimb", "Waspwend"];
  const eyeColors = ["Ivory", "Charcoal", "Ivy Green", "Mossy Green", "Chestnut",
    "Dark Brown", "Tan", "Sandy Brown", "Violet"];
  const hairColors = ["Birch Silver", "Ash Blond", "Rose Gold", "Honey Blond",
    "Brown", "Mahogany Brown", "Dark Brown", "Sienna", "Ebony", "Blue-Black"];

  const speciesEntry = lookup('species', 100); 

  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const name = `${firstName} ${lastName}`;
  
  const ageRoll = rollDice(10, 10);
  const age = 30+ageRoll.total; 
  const heightRoll = rollDice(1, 10);
  const heightRaw = 71+heightRoll.total;
  const heightFormatted = `${Math.floor(heightRaw / 12)}' ${heightRaw % 12}"`;
  const eyeColor = eyeColors[Math.floor(Math.random() * eyeColors.length)];
  const hairColor = hairColors[Math.floor(Math.random() * hairColors.length)];
  
  const baseStats = { ...speciesEntry.base_stats };
  const baseStatsRolls = {};
  for (const stat in baseStats) {
    const statRoll = rollDice(2, 10);
    baseStatsRolls[stat] = statRoll.rolls;
    baseStats[stat] += statRoll.total;
  }
  const baseSkills = basicSkillsFromStats(baseStats);
  const skills = [...baseSkills, 
    { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 },
    { name: "Language (Elthárin)", characteristic: "Int", value: baseStats.Int+30 }
];
  const talents = [
    'Acute Sense (Sight)',
    'Hardy or Second Sight', 
    'Night Vision', 
    'Read/Write or Very Resilient', 
    'Rover',
  ];

  const fate = 1
  const fortune = 2
  const movement = 5

  const career = rollOn('careers_elf_wood').result
  const careerClass = career.careerClass

  const trappings = [...getTrappings(careerClass), "career First level trappings"];

  const pending = "Add one Advance (+5) to any five of the following Skills: Athletics, Climb, Endurance, Entertain (Sing), " +
    "Intimidate, Melee (Basic), Outdoor Survival, Perception, Ranged (Bow), " +
    "Stealth (Rural), Track.\n" +
    "Choose between Talent options: Hardy or Second Sight, Read/Write or Very Resilient"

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
    fate: fate,
    fortune: fortune,
    movement: movement,
    pending: pending,
  };
}