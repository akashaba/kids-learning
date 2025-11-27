// Game configuration and educational content

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export const NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1);

// Phonics mapping - letter to sound
export const PHONICS_MAP: Record<string, string> = {
  A: 'ay as in apple',
  B: 'buh as in ball',
  C: 'kuh as in cat',
  D: 'duh as in dog',
  E: 'eh as in elephant',
  F: 'fuh as in fish',
  G: 'guh as in goat',
  H: 'huh as in hat',
  I: 'ih as in igloo',
  J: 'juh as in jump',
  K: 'kuh as in kite',
  L: 'luh as in lion',
  M: 'muh as in monkey',
  N: 'nuh as in nest',
  O: 'oh as in octopus',
  P: 'puh as in pig',
  Q: 'kwuh as in queen',
  R: 'ruh as in rabbit',
  S: 'suh as in sun',
  T: 'tuh as in tiger',
  U: 'uh as in umbrella',
  V: 'vuh as in van',
  W: 'wuh as in water',
  X: 'ks as in box',
  Y: 'yuh as in yellow',
  Z: 'zuh as in zebra',
};

// Sight words for ages 3-5
export const SIGHT_WORDS = [
  // Level 1 - Very Simple
  { word: 'I', level: 1, category: 'pronouns' },
  { word: 'a', level: 1, category: 'articles' },
  { word: 'the', level: 1, category: 'articles' },
  { word: 'is', level: 1, category: 'verbs' },
  { word: 'am', level: 1, category: 'verbs' },
  { word: 'it', level: 1, category: 'pronouns' },
  { word: 'in', level: 1, category: 'prepositions' },
  { word: 'on', level: 1, category: 'prepositions' },
  
  // Level 2 - Simple
  { word: 'and', level: 2, category: 'conjunctions' },
  { word: 'can', level: 2, category: 'verbs' },
  { word: 'see', level: 2, category: 'verbs' },
  { word: 'we', level: 2, category: 'pronouns' },
  { word: 'go', level: 2, category: 'verbs' },
  { word: 'to', level: 2, category: 'prepositions' },
  { word: 'you', level: 2, category: 'pronouns' },
  { word: 'my', level: 2, category: 'pronouns' },
  
  // Level 3 - Common Words
  { word: 'like', level: 3, category: 'verbs' },
  { word: 'look', level: 3, category: 'verbs' },
  { word: 'here', level: 3, category: 'adverbs' },
  { word: 'come', level: 3, category: 'verbs' },
  { word: 'play', level: 3, category: 'verbs' },
  { word: 'run', level: 3, category: 'verbs' },
  { word: 'big', level: 3, category: 'adjectives' },
  { word: 'little', level: 3, category: 'adjectives' },
];

// Shapes for ages 3-5
export const SHAPES = [
  { name: 'Circle', emoji: '🔴', color: '#FF6B6B', description: 'Round like a ball' },
  { name: 'Square', emoji: '🟦', color: '#4ECDC4', description: 'Four equal sides' },
  { name: 'Triangle', emoji: '🔺', color: '#FFE66D', description: 'Three sides and corners' },
  { name: 'Star', emoji: '⭐', color: '#FFC93C', description: 'Shiny with points' },
  { name: 'Heart', emoji: '❤️', color: '#FF6B9D', description: 'A shape of love' },
  { name: 'Diamond', emoji: '💎', color: '#95E1D3', description: 'Like a jewel' },
  { name: 'Rectangle', emoji: '🟩', color: '#38B000', description: 'Like a door' },
  { name: 'Oval', emoji: '🥚', color: '#F6E8C3', description: 'Like an egg' },
];

// Colors for ages 3-5
export const COLORS = [
  { name: 'Red', emoji: '🔴', hex: '#FF0000', examples: ['Apple 🍎', 'Fire Truck 🚒', 'Heart ❤️'] },
  { name: 'Blue', emoji: '🔵', hex: '#0000FF', examples: ['Sky ☁️', 'Ocean 🌊', 'Blueberry 🫐'] },
  { name: 'Yellow', emoji: '🟡', hex: '#FFFF00', examples: ['Sun ☀️', 'Banana 🍌', 'Star ⭐'] },
  { name: 'Green', emoji: '🟢', hex: '#00FF00', examples: ['Grass 🌱', 'Tree 🌳', 'Frog 🐸'] },
  { name: 'Orange', emoji: '🟠', hex: '#FFA500', examples: ['Orange 🍊', 'Pumpkin 🎃', 'Carrot 🥕'] },
  { name: 'Purple', emoji: '🟣', hex: '#800080', examples: ['Grapes 🍇', 'Eggplant 🍆', 'Plum 🌸'] },
  { name: 'Pink', emoji: '🩷', hex: '#FFC0CB', examples: ['Flower 🌸', 'Pig 🐷', 'Cotton Candy 🍭'] },
  { name: 'Brown', emoji: '🟤', hex: '#8B4513', examples: ['Bear 🐻', 'Tree 🪵', 'Chocolate 🍫'] },
  { name: 'Black', emoji: '⚫', hex: '#000000', examples: ['Night 🌙', 'Cat 🐈‍⬛', 'Ant 🐜'] },
  { name: 'White', emoji: '⚪', hex: '#FFFFFF', examples: ['Cloud ☁️', 'Snow ❄️', 'Milk 🥛'] },
];

// Animals for ages 3-5
export const ANIMALS = [
  { name: 'Dog', emoji: '🐕', sound: 'Woof woof!', fact: 'Dogs are loyal friends' },
  { name: 'Cat', emoji: '🐱', sound: 'Meow meow!', fact: 'Cats love to play and nap' },
  { name: 'Cow', emoji: '🐄', sound: 'Moo moo!', fact: 'Cows give us milk' },
  { name: 'Pig', emoji: '🐷', sound: 'Oink oink!', fact: 'Pigs are very smart' },
  { name: 'Duck', emoji: '🦆', sound: 'Quack quack!', fact: 'Ducks can swim and fly' },
  { name: 'Lion', emoji: '🦁', sound: 'Roar!', fact: 'Lions are the king of jungle' },
  { name: 'Elephant', emoji: '🐘', sound: 'Trumpet!', fact: 'Elephants have long trunks' },
  { name: 'Monkey', emoji: '🐵', sound: 'Ooh ooh ah ah!', fact: 'Monkeys love bananas' },
  { name: 'Bird', emoji: '🐦', sound: 'Tweet tweet!', fact: 'Birds can fly in the sky' },
  { name: 'Fish', emoji: '🐟', sound: 'Blub blub!', fact: 'Fish live in water' },
  { name: 'Frog', emoji: '🐸', sound: 'Ribbit ribbit!', fact: 'Frogs can jump very high' },
  { name: 'Bear', emoji: '🐻', sound: 'Growl!', fact: 'Bears love honey' },
];

// Achievement badges
export const BADGES = [
  { id: 'first-letter', name: 'First Letter!', emoji: '🅰️', requirement: 'Complete first letter' },
  { id: 'abc-master', name: 'ABC Master', emoji: '🔤', requirement: 'Learn all 26 letters' },
  { id: '10-stars', name: 'Star Collector', emoji: '⭐', requirement: 'Earn 10 stars' },
  { id: '50-stars', name: 'Star Champion', emoji: '🌟', requirement: 'Earn 50 stars' },
  { id: 'first-game', name: 'Game Player!', emoji: '🎮', requirement: 'Complete first game' },
  { id: 'shape-expert', name: 'Shape Expert', emoji: '🔷', requirement: 'Learn all shapes' },
  { id: 'color-master', name: 'Color Master', emoji: '🌈', requirement: 'Learn all colors' },
  { id: 'animal-friend', name: 'Animal Friend', emoji: '🦁', requirement: 'Meet all animals' },
  { id: 'speed-demon', name: 'Speed Demon', emoji: '⚡', requirement: 'Complete timed challenge' },
  { id: 'perfect-week', name: 'Perfect Week', emoji: '📅', requirement: 'Play 7 days in a row' },
];

// Touch target sizes (in points) - optimized for small fingers
export const TOUCH_SIZES = {
  minimum: 60,        // Minimum for kids 3-5
  button: 80,         // Standard button
  card: 100,          // Letter/Number cards
  large: 120,         // Extra large targets
};

// Animation durations (in milliseconds)
export const ANIMATIONS = {
  fast: 200,
  normal: 300,
  slow: 500,
  celebration: 1000,
  bounce: 600,
};

// Audio settings
export const AUDIO = {
  effectsVolume: 0.7,
  musicVolume: 0.3,
  speechRate: 0.75,    // Slower for kids
  speechPitch: 1.1,    // Slightly higher pitch
};

// Reward system
export const REWARDS = {
  starsPerActivity: 3,
  completionBonus: 5,
  perfectScoreBonus: 10,
};

// Session limits
export const SESSION = {
  maxPlayTimeMinutes: 30,
  reminderIntervalMinutes: 15,
  breakReminderMinutes: 20,
};
