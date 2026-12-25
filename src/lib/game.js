import seedrandom from 'seedrandom';

export const WEAKNESSES = {
  snooty: ['jock', 'lazy', 'normal'],
  uchi: ['smug', 'snooty', 'normal'],
  peppy: ['snooty', 'cranky', 'normal'],
  cranky: ['peppy', 'normal'],
  smug: ['cranky', 'lazy', 'normal'],
  jock: ['snooty', 'cranky', 'lazy', 'normal'],
  lazy: ['jock', 'snooty', 'normal'],
  normal: ['normal'],
};

export const INITIAL_TAUNTS = [
  'You dare to defy me?',
  'Give up already.',
  'Take this!',
  'I need more souls!',
  "Don't scream! Worms!",
  'Nothing personal, but I must win.',
  "You're quite the rude one.",
  "Don't cry for mercy.",
  "I can't lose!",
  'WAAAAACHAAA!',
  'Talk is cheap in battle!',
  "You picked the wrong animal to mess with!",
  'Last chance if you want to quit!',
  'Show me what you got!',
  "Okay, I'm not going to hold back!",
  "Don't worry, it'll be over soon.",
  "You're in my way!",
];

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const diceRoll = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export function randomCharacter(characters) {
  const keys = Object.keys(characters);
  if (!keys.length) return undefined;
  return characters[keys[Math.floor(Math.random() * keys.length)]];
}

export function hashCode(value) {
  const num = Math.abs(new seedrandom(String(value)).int32()).toString();
  return Number(num.substring(0, 2));
}

export function personalityModifier(attacker, defender) {
  const weakness = WEAKNESSES[attacker.personality?.toLowerCase()];
  return weakness?.includes(defender.personality?.toLowerCase()) ? 2 : 1;
}

export function createFighter(villager) {
  const hp = 10 + hashCode(villager.name['name-USen']);
  return {
    ...villager,
    hitPoints: hp,
    maxHitPoints: hp,
    power: 10,
    defense: 10,
    action: '',
  };
}
