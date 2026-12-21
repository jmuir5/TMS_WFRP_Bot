import rollDice from './rollDice.js';
import {lookup, rollOn, rollUniqueTalents} from './tables.js';
import {basicSkillsFromStats} from './skills.js';
import {getTrappings} from './trappings.js';
import { chooseCareer } from './chooseCareer.js';
import { chooseCharacteristics } from './chooseCharacteristics.js';

const speciesRollers = {
  human: createHuman,
  halfling: createHalfling,
  dwarf: createDwarf,
  high_elf: createHighElf,
  wood_elf: createWoodElf,
};

export async function createCharacter(race, careerChoice, interaction) {
  const key = race.toLowerCase();

  // Resolve "random" to a species name using the d100 table, so the odds match the book
  const species = key === 'random'
    ? rollOn('species').result.species.toLowerCase()
    : key;

  if (!Object.hasOwn(speciesRollers, species)) {
    throw new Error(`Unknown race: ${race}`);
  }

  const character = await speciesRollers[species](careerChoice, interaction, (key==='random'));

  return character;
}

async function createHuman(careerChoice, interaction, randomValue ) {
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
  
  
  const stats = await chooseCharacteristics(interaction, speciesEntry.base_stats);
  if (!stats) return null;
  const { method, baseStats, baseStatsRolls, advances  } = stats;

  const baseSkills = basicSkillsFromStats(baseStats);
  const skills = [...baseSkills, { name: "Language (Reikspiel)", characteristic: "Int", value: baseStats.Int+30 }];

  const talents = [
    'Doomed',
    ...rollUniqueTalents(4, ['Doomed']),
  ];

  const fate = 4
  const fortune = 3
  const movement = 4

  let career; 
  if (careerChoice === 'random') { 
    career = rollOn('careers_human').result
    career.extraTrappings = 2
  }
  else if (careerChoice === 'choose') { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase()}`), {stage: 'pickClass'} }
  else { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase()}`) }
  console.log(career);
  const careerClass = career.careerClass
  const careerExtraTrappings = career.extraTrappings

  const trappings = [...getTrappings(careerClass), "Career first level trappings"];

  
  const extraTrappingsString = careerExtraTrappings ? ` Add ${career.extraTrappings} trappings from your careers 2nd level and check off that many boxes on the career advancement tracker.\n` : "";
  const extraCharacteristicString = advances ? `Distribute ${advances} advances amongst your careers starting characteristics.\n` : ""; 
  
  const fateBonus = (randomValue && career.extraTrappings==2 && advances==6)
  const fatebonusString = fateBonus ? `Your character received 1 extra fate for accepting the random species, career and characteristics.\n` : ""



  const pending = extraCharacteristicString +
    "Add one Advance (+5) to any five of the following Skills: Animal Care, Charm, Cool, Evaluate, " +
    "Gossip, Haggle, Language(Bretonnian), Language (Wastelander), Leadership, Lore(Reikland), Melee (Basic), Ranged (Bow).\n" +
    "Assign 8 Advances (up to 3 max per skill) among the Skills available in your Career's first level.\n" +
    "Choose a Talent from the first level of your Career and add it to your Character Sheet.\n" +
    "Add all the trappings from your career's first level.\n" + 
    extraTrappingsString+
    fatebonusString
//here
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

async function createHalfling(careerChoice, interaction, randomValue) {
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
  
  const stats = await chooseCharacteristics(interaction, speciesEntry.base_stats);
  if (!stats) return null;
  const { method, baseStats, baseStatsRolls, advances  } = stats;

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

  let career; 
  if (careerChoice === 'random') { 
    career = rollOn('careers_human').result
    career.extraTrappings = 2
  }
  else if (careerChoice === 'choose') { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase()}`), {stage: 'pickClass'} }
  else { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase()}`) }
  console.log(career);
  const careerClass = career.careerClass
  const careerExtraTrappings = career.extraTrappings

  const trappings = [...getTrappings(careerClass), "Career first level trappings"];

  const extraTrappingsString = careerExtraTrappings ? ` Add ${career.extraTrappings} trappings from your careers 2nd level and check off that many boxes on the career advancement tracker.\n` : "";
  const extraCharacteristicString = advances ? `Distribute ${advances} advances amongst your careers starting characteristics.\n` : ""; 

  const fateBonus = (randomValue && career.extraTrappings==2 && advances==6)
  const fatebonusString = fateBonus ? `Your character received 1 extra fate for accepting the random species, career and characteristics.\n` : ""

  const pending = extraCharacteristicString +
    "Add one Advance (+5) to any five of the following Skills: Charm, Consume Alcohol, Dodge, Gamble, Haggle, Intuition," + 
    "Lore (Reikland), Perception, Sleight of Hand, Stealth (Any), Trade (Cook).\n" +
    "Assign 8 Advances (up to 3 max per skill) among the Skills available in your Career's first level.\n" +
    "Choose a Talent from the first level of your Career and add it to your Character Sheet.\n" +

    "Add all the trappings from your career's first level.\n" + 
    extraTrappingsString+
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

async function createDwarf(careerChoice, interaction, randomValue) {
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
  
  const stats = await chooseCharacteristics(interaction, speciesEntry.base_stats);
  if (!stats) return null;
  const { method, baseStats, baseStatsRolls, advances  } = stats;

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


  let career; 
  if (careerChoice === 'random') { 
    career = rollOn('careers_human').result
    career.extraTrappings = 2
  }
  else if (careerChoice === 'choose') { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase()}`), {stage: 'pickClass'} }
  else { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase()}`) }
  console.log(career);
  const careerClass = career.careerClass
  const careerExtraTrappings = career.extraTrappings

  const trappings = [...getTrappings(careerClass), "Career first level trappings"];

  const extraTrappingsString = careerExtraTrappings ? ` Add ${career.extraTrappings} trappings from your careers 2nd level and check off that many boxes on the career advancement tracker.\n` : "";
  const extraCharacteristicString = advances ? `Distribute ${advances} advances amongst your careers starting characteristics.\n` : ""; 

  const fateBonus = (randomValue && career.extraTrappings==2 && advances==6)
  const fatebonusString = fateBonus ? `Your character received 1 extra fate for accepting the random species, career and characteristics.\n` : ""

  const pending = extraCharacteristicString +
    "Add one Advance (+5) to any five of the following Skills: Consume Alcohol, Cool, Endurance, " +
    "Entertain (Storytelling), Evaluate, Intimidate, Lore (Dwarfs), Lore (Geology), " +
    "Lore (Metallurgy), Melee (Basic), Trade (Any One).\n"+
    "Chose between Talent options: Read/Write OR Relentless, Resolute OR Strong-minded.\n" +
    "Assign 8 Advances (up to 3 max per skill) among the Skills available in your Career's first level.\n" +
    "Choose a Talent from the first level of your Career and add it to your Character Sheet.\n" +
    "Add all the trappings from your career's first level.\n" + 
    extraTrappingsString+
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

async function createHighElf(careerChoice, interaction, randomValue) {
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
  
  const stats = await chooseCharacteristics(interaction, speciesEntry.base_stats);
  if (!stats) return null;
  const { method, baseStats, baseStatsRolls, advances  } = stats;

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

  let career; 
  if (careerChoice === 'random') { 
    career = rollOn('careers_human').result
    career.extraTrappings = 2
  }
  else if (careerChoice === 'choose') { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase()}`), {stage: 'pickClass'} }
  else { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase()}`) }
  console.log(career);
  const careerClass = career.careerClass
  const careerExtraTrappings = career.extraTrappings

  const trappings = [...getTrappings(careerClass), "Career first level trappings"];

  const extraTrappingsString = careerExtraTrappings ? ` Add ${career.extraTrappings} trappings from your careers 2nd level and check off that many boxes on the career advancement tracker.\n` : "";
  const extraCharacteristicString = advances ? `Distribute ${advances} advances amongst your careers starting characteristics.\n` : ""; 

  const fateBonus = (randomValue && career.extraTrappings==2 && advances==6)
  const fatebonusString = fateBonus ? `Your character received 1 extra fate for accepting the random species, career and characteristics.\n` : ""

  const pending = extraCharacteristicString +
    "Add one Advance (+5) to any five of the following Skills: Cool, Entertain (Sing), Evaluate, Leadership, " +
    "Melee (Basic), Navigation, Perception, Play (Any One), Ranged (Bow), Sail, Swim.\n" +
    "Assign 8 Advances (up to 3 max per skill) among the Skills available in your Career's first level.\n" +
    "Choose a Talent from the first level of your Career and add it to your Character Sheet.\n" +
    "Add all the trappings from your career's first level.\n" + 
    extraTrappingsString+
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

async function createWoodElf(careerChoice, interaction, randomValue) {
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
  
  const stats = await chooseCharacteristics(interaction, speciesEntry.base_stats);
  if (!stats) return null;
  const { method, baseStats, baseStatsRolls, advances  } = stats;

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

  let career; 
  if (careerChoice === 'random') { 
    career = rollOn('careers_human').result
    career.extraTrappings = 2
  }
  else if (careerChoice === 'choose') { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase()}`), {stage: 'pickClass'} }
  else { career = await chooseCareer(interaction, `careers_${speciesEntry.species.toLowerCase()}`) }
  console.log(career);
  const careerClass = career.careerClass
  const careerExtraTrappings = career.extraTrappings

  const trappings = [...getTrappings(careerClass), "Career first level trappings"];

  const extraTrappingsString = careerExtraTrappings ? ` Add ${career.extraTrappings} trappings from your careers 2nd level and check off that many boxes on the career advancement tracker.\n` : "";
  const extraCharacteristicString = advances ? `Distribute ${advances} advances amongst your careers starting characteristics.\n` : ""; 

  const fateBonus = (randomValue && career.extraTrappings==2 && advances==6)
  const fatebonusString = fateBonus ? `Your character received 1 extra fate for accepting the random species, career and characteristics.\n` : ""

  const pending = extraCharacteristicString +
    "Add one Advance (+5) to any five of the following Skills: Athletics, Climb, Endurance, Entertain (Sing), " +
    "Intimidate, Melee (Basic), Outdoor Survival, Perception, Ranged (Bow), " +
    "Stealth (Rural), Track.\n" +
    "Choose between Talent options: Hardy or Second Sight, Read/Write or Very Resilien.\n" +
    "Assign 8 Advances (up to 3 max per skill) among the Skills available in your Career's first level.\n" +
    "Choose a Talent from the first level of your Career and add it to your Character Sheet.\n" +
    "Add all the trappings from your career's first level.\n" + 
    extraTrappingsString+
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