// The Wordwell lexicon: real English words in named categories, the game's
// wordbook. Every word the game accepts lives here; the codex screen shows
// each category with how many of its words the player has mined. All words
// are 3 to 8 letters so they can be spelled as a path on the 6x6 well.
export const CATEGORIES = [
  {
    name: 'ANIMALS', blurb: 'fur, feather and fin',
    words: [
      'cat', 'dog', 'fox', 'owl', 'bear', 'wolf', 'lion', 'tiger', 'horse',
      'sheep', 'goat', 'mouse', 'rat', 'bat', 'frog', 'toad', 'snake', 'eagle',
      'hawk', 'crow', 'dove', 'duck', 'goose', 'hen', 'pig', 'cow', 'deer',
      'elk', 'moose', 'zebra', 'camel', 'llama', 'alpaca', 'panda', 'koala', 'otter',
      'beaver', 'badger', 'mole', 'vole', 'shrew', 'hare', 'rabbit', 'squirrel', 'chipmunk',
      'raccoon', 'skunk', 'ferret', 'weasel', 'mink', 'seal', 'whale', 'shark', 'dolphin',
      'trout', 'salmon', 'bass', 'perch', 'carp', 'eel', 'crab', 'lobster', 'shrimp',
      'squid', 'octopus', 'seahorse', 'penguin', 'flamingo', 'pelican', 'heron', 'crane', 'stork',
      'sparrow', 'robin', 'finch', 'wren', 'jay', 'magpie', 'raven', 'falcon', 'vulture',
      'ostrich', 'emu', 'kiwi', 'cobra', 'viper', 'python', 'gecko', 'iguana', 'tortoise',
      'turtle', 'lizard', 'monkey', 'gorilla', 'baboon', 'leopard', 'jaguar', 'cheetah', 'cougar',
      'bobcat', 'lynx', 'hyena', 'jackal', 'coyote', 'bison', 'buffalo', 'rhino', 'hippo',
      'giraffe', 'elephant', 'kangaroo', 'wombat', 'platypus', 'hedgehog', 'anteater', 'sloth', 'lemur',
      'gibbon', 'ocelot', 'serval', 'tapir', 'okapi', 'capybara', 'quokka', 'dingo', 'marten',
      'fisher', 'sable', 'ermine', 'stoat',
    ],
  },
  {
    name: 'FOOD', blurb: 'from the kitchen garden',
    words: [
      'apple', 'banana', 'orange', 'grape', 'lemon', 'lime', 'peach', 'pear', 'plum',
      'melon', 'berry', 'cherry', 'mango', 'papaya', 'kiwi', 'fig', 'date', 'olive',
      'bread', 'butter', 'cheese', 'cream', 'milk', 'yogurt', 'honey', 'sugar', 'salt',
      'pepper', 'garlic', 'onion', 'potato', 'tomato', 'carrot', 'celery', 'lettuce', 'cabbage',
      'spinach', 'kale', 'bean', 'pea', 'corn', 'rice', 'wheat', 'oat', 'barley',
      'rye', 'flour', 'pasta', 'noodle', 'pizza', 'burger', 'taco', 'sushi', 'ramen',
      'soup', 'stew', 'roast', 'steak', 'pork', 'lamb', 'beef', 'chicken', 'turkey',
      'bacon', 'sausage', 'ham', 'egg', 'toast', 'bagel', 'muffin', 'cookie', 'cake',
      'pie', 'tart', 'jam', 'jelly', 'syrup', 'sauce', 'gravy', 'salad', 'sandwich',
      'coffee', 'cocoa', 'ginger', 'cumin', 'thyme', 'basil', 'mint', 'dill', 'almond',
      'walnut', 'peanut', 'cashew', 'raisin', 'prune', 'apricot', 'coconut', 'avocado', 'cucumber',
      'pumpkin', 'zucchini', 'eggplant', 'broccoli', 'turnip', 'radish', 'beet', 'yam', 'mushroom',
      'truffle', 'vinegar', 'mustard', 'ketchup', 'pickle',
    ],
  },
  {
    name: 'NATURE', blurb: 'hills, water and weather',
    words: [
      'tree', 'leaf', 'flower', 'grass', 'stone', 'rock', 'river', 'lake', 'pond',
      'ocean', 'sea', 'wave', 'beach', 'sand', 'dune', 'cliff', 'cave', 'hill',
      'mountain', 'valley', 'forest', 'jungle', 'desert', 'meadow', 'prairie', 'swamp', 'marsh',
      'bog', 'fern', 'moss', 'pine', 'oak', 'maple', 'birch', 'willow', 'cedar',
      'elm', 'ash', 'rose', 'tulip', 'daisy', 'lily', 'iris', 'violet', 'orchid',
      'seed', 'root', 'stem', 'bark', 'branch', 'twig', 'petal', 'pollen', 'thorn',
      'vine', 'ivy', 'lichen', 'coral', 'reef', 'tide', 'surf', 'foam', 'mist',
      'fog', 'rain', 'snow', 'hail', 'sleet', 'frost', 'dew', 'cloud', 'storm',
      'thunder', 'rainbow', 'moon', 'star', 'sun', 'sky', 'comet', 'meteor', 'aurora',
      'eclipse', 'sunset', 'sunrise', 'dawn', 'dusk', 'twilight', 'ember', 'flame', 'breeze',
      'gale', 'blizzard', 'monsoon', 'drought', 'flood', 'glacier', 'volcano', 'canyon', 'gorge',
      'island', 'harbour', 'lagoon', 'grove', 'thicket', 'orchard', 'vineyard', 'pasture',
    ],
  },
  {
    name: 'HOME', blurb: 'rooms and the things in them',
    words: [
      'house', 'room', 'kitchen', 'bedroom', 'bathroom', 'attic', 'cellar', 'garage', 'porch',
      'patio', 'garden', 'fence', 'gate', 'door', 'window', 'stair', 'chair', 'table',
      'sofa', 'bed', 'lamp', 'candle', 'mirror', 'clock', 'radio', 'phone', 'book',
      'shelf', 'desk', 'drawer', 'closet', 'chest', 'trunk', 'blanket', 'pillow', 'towel',
      'soap', 'brush', 'comb', 'razor', 'curtain', 'carpet', 'rug', 'floor', 'wall',
      'roof', 'chimney', 'brick', 'hearth', 'kettle', 'teapot', 'mug', 'plate', 'bowl',
      'cup', 'glass', 'bottle', 'jar', 'box', 'bag', 'basket', 'cradle', 'rocker',
      'lantern', 'cushion', 'quilt', 'mattress', 'wardrobe', 'pantry', 'hallway', 'balcony', 'terrace',
      'veranda', 'doorbell', 'keyhole', 'doormat', 'armchair', 'napkin', 'cutlery', 'saucer', 'skillet',
      'saucepan', 'oven', 'stove', 'fridge', 'freezer', 'toaster',
    ],
  },
  {
    name: 'TOOLS', blurb: 'what hands are for',
    words: [
      'hammer', 'nail', 'screw', 'wrench', 'pliers', 'saw', 'drill', 'chisel', 'plane',
      'level', 'ruler', 'tape', 'knife', 'fork', 'spoon', 'rope', 'chain', 'hook',
      'bolt', 'nut', 'washer', 'spring', 'gear', 'wheel', 'axle', 'belt', 'pulley',
      'lever', 'crank', 'handle', 'knob', 'latch', 'hinge', 'lock', 'key', 'ladder',
      'shovel', 'spade', 'rake', 'hoe', 'trowel', 'sickle', 'scythe', 'axe', 'hatchet',
      'mallet', 'anvil', 'forge', 'tongs', 'file', 'rasp', 'awl', 'needle', 'thread',
      'thimble', 'loom', 'spindle', 'distaff', 'shears', 'scissors', 'brush', 'comb', 'bucket',
      'barrel', 'crate', 'saddle', 'bridle', 'harness', 'lantern', 'candle', 'torch', 'flint',
      'tinder', 'bellows', 'mortar', 'pestle', 'sieve', 'funnel', 'ladle', 'whisk', 'grater',
      'peeler',
    ],
  },
  {
    name: 'BODY', blurb: 'from head to heel',
    words: [
      'head', 'face', 'eye', 'ear', 'nose', 'mouth', 'tooth', 'tongue', 'chin',
      'cheek', 'neck', 'shoulder', 'arm', 'elbow', 'wrist', 'hand', 'finger', 'thumb',
      'chest', 'back', 'waist', 'hip', 'leg', 'knee', 'ankle', 'foot', 'toe',
      'heel', 'skin', 'bone', 'muscle', 'nerve', 'vein', 'heart', 'lung', 'liver',
      'brain', 'blood', 'hair', 'beard', 'brow', 'lash', 'lip', 'palm', 'knuckle',
      'nail', 'rib', 'spine', 'skull', 'jaw', 'throat', 'stomach', 'kidney', 'spleen',
      'artery', 'pulse', 'breath', 'sight', 'hearing', 'touch', 'taste', 'smell', 'forearm',
      'shin', 'calf', 'thigh', 'freckle', 'dimple', 'eyelash', 'eyebrow', 'nostril', 'earlobe',
      'toenail', 'instep', 'arch', 'sole',
    ],
  },
  {
    name: 'WEATHER', blurb: 'sky in every mood',
    words: [
      'rain', 'snow', 'wind', 'storm', 'cloud', 'fog', 'mist', 'hail', 'sleet',
      'frost', 'dew', 'thunder', 'rainbow', 'sunshine', 'sunset', 'sunrise', 'breeze', 'gale',
      'tornado', 'cyclone', 'blizzard', 'monsoon', 'drought', 'flood', 'shower', 'drizzle', 'downpour',
      'flurry', 'sunbeam', 'moonbeam', 'twilight', 'overcast', 'humid', 'sultry', 'chilly', 'balmy',
      'crisp', 'muggy', 'tempest', 'squall', 'gust', 'zephyr', 'sirocco', 'mistral', 'sprinkle',
      'torrent', 'deluge', 'glacier', 'icicle', 'snowfall', 'rainfall', 'raindrop', 'heatwave',
    ],
  },
  {
    name: 'TRAVEL', blurb: 'roads, rails and sails',
    words: [
      'road', 'street', 'bridge', 'tunnel', 'train', 'plane', 'boat', 'ship', 'ferry',
      'bus', 'taxi', 'car', 'bike', 'walk', 'hike', 'trail', 'map', 'compass',
      'ticket', 'passport', 'hotel', 'journey', 'voyage', 'trip', 'tour', 'cruise', 'sail',
      'anchor', 'harbour', 'port', 'dock', 'pier', 'quay', 'beacon', 'lantern', 'carriage',
      'wagon', 'coach', 'cart', 'sled', 'sleigh', 'canoe', 'kayak', 'raft', 'yacht',
      'barge', 'tugboat', 'steamer', 'liner', 'airport', 'runway', 'hangar', 'station', 'platform',
      'railway', 'caboose', 'sleeper', 'dining', 'luggage', 'suitcase', 'backpack', 'rucksack', 'satchel',
      'visa', 'customs', 'border', 'frontier', 'outpost', 'inn', 'tavern', 'hostel', 'lodge',
      'cabin', 'cottage', 'village', 'town', 'city', 'market', 'square', 'plaza', 'avenue',
      'alley', 'lane', 'highway', 'freeway', 'junction', 'footpath', 'sidewalk',
    ],
  },
  {
    name: 'MUSIC', blurb: 'tunes and the tools that make them',
    words: [
      'song', 'tune', 'melody', 'rhythm', 'beat', 'drum', 'piano', 'guitar', 'violin',
      'flute', 'harp', 'horn', 'bell', 'choir', 'opera', 'ballet', 'jazz', 'blues',
      'rock', 'pop', 'folk', 'hymn', 'anthem', 'ballad', 'chorus', 'verse', 'refrain',
      'harmony', 'chord', 'note', 'scale', 'octave', 'tempo', 'sonata', 'symphony', 'concerto',
      'overture', 'minuet', 'waltz', 'polka', 'tango', 'samba', 'rumba', 'mamba', 'banjo',
      'mandolin', 'ukulele', 'cello', 'viola', 'oboe', 'clarinet', 'bassoon', 'trumpet', 'trombone',
      'tuba', 'maraca', 'cymbal', 'gong', 'marimba', 'organ', 'soprano', 'alto', 'tenor',
      'bass', 'baritone', 'falsetto', 'lullaby', 'serenade', 'nocturne', 'rhapsody', 'elegy', 'dirge',
      'carol', 'chant', 'psalm', 'shanty', 'jingle', 'fanfare', 'encore', 'finale',
    ],
  },
  {
    name: 'SPORT', blurb: 'games people play',
    words: [
      'ball', 'game', 'goal', 'team', 'score', 'win', 'race', 'run', 'jump',
      'swim', 'dive', 'kick', 'pass', 'throw', 'catch', 'pitch', 'bat', 'racket',
      'net', 'court', 'field', 'track', 'arena', 'stadium', 'medal', 'trophy', 'champion',
      'sprint', 'marathon', 'hurdle', 'javelin', 'discus', 'shotput', 'archery', 'fencing', 'boxing',
      'judo', 'karate', 'rowing', 'sailing', 'surfing', 'skiing', 'skating', 'hockey', 'soccer',
      'rugby', 'cricket', 'baseball', 'tennis', 'golf', 'bowling', 'snooker', 'darts', 'chess',
      'checkers', 'dominoes', 'cycling', 'climbing', 'hiking', 'kayaking', 'canoeing', 'fishing', 'hunting',
      'shooting', 'acrobat', 'tumbling', 'vault', 'balance', 'backflip', 'twist', 'relay', 'heat',
      'final', 'knockout', 'playoff', 'league', 'cup', 'shield', 'derby',
    ],
  },
];

// The lookup set: every word, lowercased, deduplicated.
export const WORD_SET = new Set();
for (const cat of CATEGORIES) {
  for (const w of cat.words) WORD_SET.add(w);
}
// Category of a word, for the codex counts.
export const WORD_CATEGORY = new Map();
for (const cat of CATEGORIES) {
  for (const w of cat.words) {
    if (!WORD_CATEGORY.has(w)) WORD_CATEGORY.set(w, cat.name);
  }
}
export const LEXICON_SIZE = WORD_SET.size;
export const MIN_WORD = 3;
export const MAX_WORD = 8;

// Letter bag for refilling the well: weighted by English frequency, so the
// grid stays spellable. Drawn only from the seeded RNG — no clock, no
// Math.random anywhere in the game.
const BAG =
  'eeeeeeeeeeee' + 'aaaaaaaaa' + 'iiiiiiiii' + 'oooooooo' + 'nnnnnn' +
  'rrrrrr' + 'tttttt' + 'llll' + 'ssss' + 'uuuu' + 'dddd' + 'gggg' +
  'bb' + 'cc' + 'mm' + 'pp' + 'ff' + 'hh' + 'vv' + 'ww' + 'yy' +
  'k' + 'j' + 'x' + 'q' + 'z';
export function drawLetter(rng) {
  return BAG[Math.floor(rng() * BAG.length)];
}

// Points for a word of a given length (before gold and chain multipliers).
export function basePoints(len) {
  if (len <= 3) return 30;
  if (len === 4) return 50;
  if (len === 5) return 80;
  if (len === 6) return 120;
  if (len === 7) return 180;
  return 250;
}
