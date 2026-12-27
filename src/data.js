// All the words in the workbook live here, so they're easy to tweak.

export const RATING_BAR = 4.4;
export const MAX_FINAL = 3;

export const CATEGORIES = [
  {
    id: 'museums',
    name: 'Museums & galleries',
    icon: '🖼️',
    search: 'museums and art galleries',
    intro: 'Go slow. Sit on the bench. Let one piece find you.',
    prompts: ['Which is your favorite piece?', 'One new thing you noticed?'],
    photoHint: 'Your favorite piece',
  },
  {
    id: 'cafes',
    name: 'Cafés',
    icon: '☕',
    search: 'cafes and coffee shops',
    intro: 'A café is a living room you get to borrow.',
    prompts: ['What do you order?', 'Best seat in the house?'],
    photoHint: 'Show me a photo of your favorite drink',
  },
  {
    id: 'outdoors',
    name: 'Parks, trails & the outdoors',
    icon: '🌿',
    search: 'parks and walking trails',
    intro: 'Somewhere with sky, trees, and nowhere you need to be.',
    prompts: ['What did you see, hear or smell?', 'Best time of day to go?'],
    photoHint: 'The view',
  },
  {
    id: 'crafts',
    name: 'Crafts, hobbies & shows',
    icon: '🪡',
    search: 'craft workshops pottery classes and live shows',
    intro: 'Classes, open studios, open mics, comedy nights, the weird and wonderful.',
    prompts: ['What did you make or watch?', 'Would you go back? With whom?'],
    photoHint: 'What you made (or saw)',
  },
  {
    id: 'bookstores',
    name: 'Bookstores',
    icon: '📚',
    search: 'independent bookstores',
    intro: 'Judge at least one book by its cover today.',
    prompts: ['What did you leave with (or wish you had)?', 'Favorite section or shelf?'],
    photoHint: 'Your shelf find',
  },
  {
    id: 'restaurants',
    name: 'Restaurants',
    icon: '🍛',
    search: 'restaurants',
    intro: 'The places you\u2019ll take visitors, and the ones you keep for yourself.',
    prompts: ['What\u2019s the order?', 'Solo, date night, or a big table of friends?'],
    photoHint: 'The dish',
  },
  {
    id: 'shops',
    name: 'Small local shops',
    icon: '🛍️',
    search: 'local boutiques and gift shops',
    intro: 'Plant shops, stationery, vintage, the corner store with the cat.',
    prompts: ['Best find?', 'Who runs it?'],
    photoHint: 'Your treasure',
  },
  {
    id: 'thirdspaces',
    name: 'Other third spaces',
    icon: '🪴',
    search: 'community spaces and community centers',
    intro: 'Not home, not work. Somewhere you can just be.',
    prompts: ['What do you do here?', 'How does it make you feel?'],
    photoHint: 'The spot',
  },
  {
    id: 'other',
    name: 'Other: cinema, theatre, library\u2026',
    icon: '🎭',
    search: 'independent cinemas theatres and public libraries',
    intro: 'Dark rooms with stories in them, and quiet rooms full of books.',
    prompts: ['What did you see or borrow?', 'Would you recommend it?'],
    photoHint: 'Ticket stub or library card',
  },
];

export const QUESTS = [
  {
    id: 'creative',
    mood: 'Creative',
    icon: '🎨',
    blurb: 'Museum-heavy. Fill the well.',
    stops: [
      { cat: 'museums', task: 'Find one piece that stops you. Sketch it, badly, on purpose.' },
      { cat: 'shops', task: 'Pick up one small supply: a pen, a postcard, a strange paper.' },
      { cat: 'museums', task: 'Second gallery. Notice one color you keep seeing.' },
      { cat: 'cafes', task: 'Sit with a drink and make something from what you saw.' },
    ],
  },
  {
    id: 'reflective',
    mood: 'Reflective',
    icon: '📖',
    blurb: 'Café and bookstore heavy. Slow pages.',
    stops: [
      { cat: 'cafes', task: 'Order something warm. Write three pages, no editing.' },
      { cat: 'bookstores', task: 'Browse with no plan. Read the first page of three books.' },
      { cat: 'bookstores', task: 'Second shop. Leave with one book (or one quote).' },
      { cat: 'cafes', task: 'Somewhere new. Start reading it.' },
    ],
  },
  {
    id: 'outdoorsy',
    mood: 'Outdoorsy',
    icon: '🌤️',
    blurb: 'Park heavy. Sun on your face.',
    stops: [
      { cat: 'cafes', task: 'Grab something to go.' },
      { cat: 'outdoors', task: 'Walk until your shoulders drop. Phone in pocket.' },
      { cat: 'outdoors', task: 'Second green place. Find a tree to sit under.' },
      { anchor: 'sunset', task: 'End at your sunset spot. Stay until the colors change.' },
    ],
  },
  {
    id: 'chill',
    mood: 'Chill',
    icon: '🫖',
    blurb: 'A bit of everything. Zero pressure.',
    stops: [
      { cat: 'shops', task: 'Wander a little shop. Touch all the things.' },
      { cat: 'restaurants', task: 'Order the thing you always order. Or the opposite.' },
      { cat: 'other', task: 'A film, a play, or a library corner.' },
    ],
  },
];

export const ANCHORS = [
  { id: 'sunset', label: 'Best sunset spot', icon: '🌅' },
  { id: 'dish', label: 'Best', dish: true, defaultDish: 'Katsu chicken', icon: '🍱' },
  { id: 'weekend', label: 'Best café for weekend reflection / diary', icon: '📓' },
  { id: 'gloomy', label: 'Best spot for a bad-weather, gloomy day', icon: '🌧️' },
];

export const WHAT_DO = [
  { id: 'restless', feeling: 'Is your mind restless? Thoughts racing?', action: 'Color or paint.', icon: '🖌️', cat: 'crafts' },
  { id: 'wall', feeling: 'Hit a creative wall?', action: 'Read something new.', icon: '📕', cat: 'bookstores' },
  { id: 'anxiety', feeling: 'In the throes of anxiety?', action: 'Move your body: take a long walk, dance it out.', icon: '💃', cat: 'outdoors' },
];

export const TRANSPORT = [
  { id: 'transit', label: 'Public transportation', icon: '🚇', hint: 'Which line? Which card or app?' },
  { id: 'cab', label: 'Cabs / rideshare', icon: '🚕', hint: 'Which app works best here?' },
  { id: 'car', label: 'Car', icon: '🚗', hint: 'Where do you park?' },
];

export const ESSENTIAL_SUGGESTIONS = ['Pharmacy', 'Urgent care', 'Laundry', 'Hardware store', 'Post office', 'Doctor', 'Hair salon'];

export const DECOR = [
  { id: 'lighting', label: 'Lighting', icon: '💡', hint: 'Warm bulbs, one lamp you love, candles.' },
  { id: 'plants', label: 'Plants', icon: '🪴', hint: 'Start with one that\u2019s hard to kill.' },
  { id: 'books', label: 'Books', icon: '📚', hint: 'Face your favorites cover-out.' },
  { id: 'seating', label: 'Floor seating', icon: '🧘', hint: 'Cushions, a pouf, a corner to sink into.' },
  { id: 'art', label: 'Art that makes you feel seen', icon: '🖼️', hint: 'Prints, postcards, your own work.' },
  { id: 'trinkets', label: 'Trinkets that bring joy', icon: '🐚', hint: 'Shells, tickets, the weird little frog.' },
];

export const SECTIONS = [
  { id: 'quests', label: 'Quests' },
  ...CATEGORIES.map((c) => ({ id: c.id, label: c.name })),
  { id: 'anchors', label: 'Anchors' },
  { id: 'whatdo', label: 'What do I do?' },
  { id: 'survival', label: 'Survival mode' },
  { id: 'dressing', label: 'Dopamine dressing' },
  { id: 'home', label: 'Building a home' },
];
