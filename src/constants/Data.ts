export const SENTS = [
  'Plants are living organisms that make their own food using photosynthesis.',
  'Photosynthesis happens in the leaves inside tiny structures called chloroplasts.',
  'Plants take in sunlight, water and carbon dioxide to produce glucose and oxygen.',
  'The oxygen released by plants is what we breathe every day to stay alive.',
  'Without plants, most life on Earth would not be able to survive at all.',
];

export const LYRICS: string[][] = [
  ['Plants are living, green and bright,', 'Making food with morning light,', 'Photosynthesis is the name,', 'Plants and sunlight play the game!'],
  ['In the leaves so green and wide,', 'Chloroplasts are found inside,', 'That is where the magic grows,', 'That is where the food plant shows!'],
  ['Sunlight, water, CO two,', 'Plants make glucose good and true,', 'Oxygen they send to air,', 'Oxygen for us to share!'],
  ['Every breath that we take in,', "Plants have made it, let's begin,", 'Oxygen from leaves so free,', 'Plants give life to you and me!'],
  ['Without plants the world would end,', 'On the plants we all depend,', 'Life on Earth needs plants to grow,', 'That is all we need to know!'],
];

export const QUIZ = [
  { q: 'What do plants use to make food?', opts: ['Sunlight, water and CO2', 'Rain and wind only', 'Insects and minerals'], c: 0, hint: 'Think sunshine and water!' },
  { q: 'Where does photosynthesis happen?', opts: ['In the roots', 'In leaves – inside chloroplasts', 'Only in flowers'], c: 1, hint: 'The green parts hold the secret!' },
  { q: 'What gas do plants release?', opts: ['Carbon dioxide', 'Nitrogen gas', 'Oxygen'], c: 2, hint: 'It keeps all animals alive!' },
  { q: 'What are chloroplasts?', opts: ['Food particles', 'Structures in leaves for photosynthesis', 'Types of roots'], c: 1, hint: 'Where the magic happens inside the leaf!' },
  { q: 'What would happen without plants?', opts: ['Nothing would change', 'Most life could not survive', 'Animals would grow bigger'], c: 1, hint: 'Think about oxygen and food chains.' },
];

export const VR_PROMPTS = [
  "Hello my dear, let's learn something amazing today.",
  'You are doing so well, I am very proud of you.',
  'Plants make food using sunlight and water every day.',
  'Keep going, you are learning something new and wonderful.',
  "Well done! You finished today's lesson beautifully.",
];

export const SPD_LABELS = ['Very slow', 'Slightly slow', 'Normal', 'Slightly fast', 'Fast'];

export const LESSONS = [
  { emoji: '📚', title: 'Plants & Photosynthesis', sub: 'Science · 5 sentences', progress: 80, done: false, bg: 'purpleLight' as const },
  { emoji: '🌊', title: 'The Water Cycle', sub: 'Geography · done', progress: 100, done: true, bg: 'tealLight' as const },
  { emoji: '🔢', title: 'Addition & Subtraction', sub: 'Maths · 40%', progress: 40, done: false, bg: 'amberLight' as const },
];
