export const COMPOST_CATEGORIES = Object.freeze({
  green: {
    id: 'green',
    name: 'Green Materials',
    subtitle: 'Nitrogen-Rich',
    color: '#78B957',
    accent: '#F2C66D',
    description: 'Fresh, moist organic matter that provides nitrogen to heat up microbes.',
    binTip: 'Fruit peels, veggie scraps, grass clippings, coffee grounds'
  },
  brown: {
    id: 'brown',
    name: 'Brown Materials',
    subtitle: 'Carbon-Rich',
    color: '#E58B52',
    accent: '#8C5738',
    description: 'Dry, woody materials that supply carbon and keep air flowing through the pile.',
    binTip: 'Dry leaves, small twigs, straw, shredded cardboard'
  },
  finished: {
    id: 'finished',
    name: 'Finished Compost',
    subtitle: 'Nutrient Soil',
    color: '#8C5738',
    accent: '#78B957',
    description: 'Dark, crumbly, earthy humus ready to nourish garden beds and sprouts.',
    binTip: 'Mature dark compost, rich humus, cured garden soil'
  }
});

export const MATERIALS_CATALOG = [
  // GREEN MATERIALS
  {
    id: 'apple_core',
    name: 'Apple Core',
    category: 'green',
    shape: 'apple',
    moistureDelta: 8,
    tempDelta: 4,
    minLevel: 1,
    fact: 'Fruit scraps are nitrogen-rich Greens that fuel friendly compost microbes!'
  },
  {
    id: 'carrot_tops',
    name: 'Vegetable Peels',
    category: 'green',
    shape: 'carrot',
    moistureDelta: 7,
    tempDelta: 4,
    minLevel: 1,
    fact: 'Vegetable peels break down quickly and add essential moisture and nitrogen.'
  },
  {
    id: 'banana_peel',
    name: 'Banana Peel',
    category: 'green',
    shape: 'banana',
    moistureDelta: 9,
    tempDelta: 5,
    minLevel: 1,
    fact: 'Banana peels are packed with potassium and nitrogen—a Green bin favorite!'
  },
  {
    id: 'grass_clippings',
    name: 'Grass Clippings',
    category: 'green',
    shape: 'grass',
    moistureDelta: 10,
    tempDelta: 7,
    minLevel: 2,
    fact: 'Fresh grass clippings heat up a compost pile fast—mix with Browns for airflow.'
  },
  {
    id: 'coffee_grounds',
    name: 'Coffee Grounds',
    category: 'green',
    shape: 'coffee',
    moistureDelta: 6,
    tempDelta: 6,
    minLevel: 2,
    fact: 'Even though they look brown, coffee grounds are nitrogen-rich Green materials!'
  },
  {
    id: 'eggshells',
    name: 'Crushed Eggshells',
    category: 'green',
    shape: 'eggshell',
    moistureDelta: 2,
    tempDelta: 2,
    minLevel: 2,
    fact: 'Crushed eggshells add calcium to fresh kitchen Greens for stronger plant roots.'
  },
  {
    id: 'herb_cuttings',
    name: 'Fresh Plant Cuttings',
    category: 'green',
    shape: 'herb',
    moistureDelta: 8,
    tempDelta: 4,
    minLevel: 3,
    fact: 'Fresh green garden trimmings supply living enzymes and nitrogen.'
  },

  // BROWN MATERIALS
  {
    id: 'dry_leaves',
    name: 'Dry Autumn Leaves',
    category: 'brown',
    shape: 'leaf',
    moistureDelta: -7,
    tempDelta: -3,
    minLevel: 1,
    fact: 'Crisp dry leaves are carbon-rich Browns that balance wet kitchen scraps.'
  },
  {
    id: 'small_twigs',
    name: 'Small Twigs',
    category: 'brown',
    shape: 'twig',
    moistureDelta: -6,
    tempDelta: -2,
    minLevel: 1,
    fact: 'Small twigs create air pockets inside the compost pile so microbes can breathe.'
  },
  {
    id: 'shredded_cardboard',
    name: 'Shredded Cardboard',
    category: 'brown',
    shape: 'cardboard',
    moistureDelta: -9,
    tempDelta: -3,
    minLevel: 2,
    fact: 'Plain shredded cardboard absorbs excess moisture and delivers pure carbon!'
  },
  {
    id: 'dry_straw',
    name: 'Dry Golden Straw',
    category: 'brown',
    shape: 'straw',
    moistureDelta: -8,
    tempDelta: -2,
    minLevel: 3,
    fact: 'Dry straw keeps the compost pile fluffy, aerated, and odor-free.'
  },
  {
    id: 'dried_husks',
    name: 'Dry Pine & Husks',
    category: 'brown',
    shape: 'pinecone',
    moistureDelta: -7,
    tempDelta: -3,
    minLevel: 4,
    fact: 'Dry woody husks provide slow-release carbon structure for long composting.'
  },

  // FINISHED COMPOST
  {
    id: 'mature_compost',
    name: 'Mature Dark Compost',
    category: 'finished',
    shape: 'compost_mound',
    moistureDelta: 0,
    tempDelta: 0,
    minLevel: 1,
    fact: 'Dark, crumbly, earthy-smelling compost is fully cured and ready for the garden!'
  },
  {
    id: 'nutrient_soil',
    name: 'Nutrient-Rich Soil',
    category: 'finished',
    shape: 'soil_pot',
    moistureDelta: 0,
    tempDelta: 0,
    minLevel: 3,
    fact: 'Living humus teems with beneficial nutrients that help seedlings thrive.'
  },
  {
    id: 'cured_humus',
    name: 'Cured Garden Humus',
    category: 'finished',
    shape: 'humus_scoop',
    moistureDelta: 0,
    tempDelta: 0,
    minLevel: 4,
    fact: 'Cured humus holds water like a sponge and feeds flowers naturally.'
  }
];

export const SPECIAL_BONUS_ITEMS = [
  {
    id: 'golden_worm',
    name: 'Red Wiggler Helper',
    category: 'any',
    shape: 'worm_star',
    bonusPoints: 180,
    fact: 'Compost worms aerate the soil and speed up decomposition! +180 Bonus!'
  },
  {
    id: 'sun_dew',
    name: 'Morning Dew Drop',
    category: 'any',
    shape: 'dew_gem',
    bonusPoints: 150,
    fact: 'Balanced moisture keeps the Living Compost thriving! Balance restored!'
  }
];

export function getMaterialsForLevel(levelNumber) {
  return MATERIALS_CATALOG.filter((m) => m.minLevel <= levelNumber);
}
