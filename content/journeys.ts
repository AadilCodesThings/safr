export type Journey = {
  id: string; // "baghdad-950"
  title: string; // "Baghdad, 950"
  subtitle: string; // "City of Peace under the Abbasids"
  era: string; // "10th century CE"
  region: string; // "Iraq"
  status: "playable" | "locked";
  kind: "journey" | "storytime" | "route";
  cover: string; // image path
  chapters: Chapter[];
  fullMenu: string[]; // dish ids that make up the unlocked iftar menu
  giving: { label: string; query: string; fallbackUrl: string }; // LaunchGood
  sources: Source[];
};

export type Chapter = {
  id: string;
  number: number;
  title: string;
  story: string[]; // paragraphs (markdown ok)
  choice: {
    prompt: string;
    options: {
      id: string;
      label: string;
      scene: string[]; // the swapped scene paragraphs
      souvenir: { id: string; name: string; description: string; icon: string };
    }[];
  };
  reflection: {
    type: "verse" | "hadith";
    ref: string; // verse key like "2:183" (fetched from Quran Foundation API)
    framing: string; // our 1–2 lines on why it fits this chapter
  };
  knowVsImagined: { know: string[]; imagined: string[]; sourceIds: string[] };
  dishId: string;
};

export type Dish = {
  id: string;
  name: string;
  nameArabic?: string;
  description: string;
  historicalNote: string; // what the source says
  thenAndNow?: string; // e.g. harees is still a Ramadan staple today
  serves: number;
  timeMinutes: number;
  ingredients: {
    item: string;
    amount: string;
    searchTerm: string;
    substitute?: string;
  }[];
  steps: { text: string; kidFriendly?: boolean }[];
  sourceIds: string[];
};

export type Source = {
  id: string;
  title: string;
  author?: string;
  note?: string;
};

export const SOURCES: Record<string, Source> = {
  warraq: {
    id: "warraq",
    title: "Kitab al-Tabikh (The Book of Dishes)",
    author: "Ibn Sayyar al-Warraq (10th century CE)",
    note: "Oldest surviving Arabic cookbook, compiled in Abbasid Baghdad. [VERIFY edition details]",
  },
  nasrallah: {
    id: "nasrallah",
    title: "Annals of the Caliphs' Kitchens",
    author: "Nawal Nasrallah (Brill, 2007)",
    note: "English translation and commentary on Ibn Sayyar al-Warraq's Kitab al-Tabikh with modern culinary notes. [VERIFY]",
  },
};

export const DISHES: Record<string, Dish> = {
  "dates-julab": {
    id: "dates-julab",
    name: "Dates & Julab (Rose-Water Drink)",
    nameArabic: "تمر وجلاب",
    description:
      "Sweet Medjool or Khudri dates paired with chilled julab—a fragrant rose-water and sugar syrup infusion that revived fasting travelers in Abbasid Baghdad.",
    historicalNote:
      "PLACEHOLDER [VERIFY]: Ibn Sayyar al-Warraq records julab (from Persian gulab, rose water) among the restorative syrups and drinks served before a meal in 10th-century Baghdad.",
    thenAndNow:
      "Breaking the fast with dates and a floral chilled drink remains a beloved Ramadan opening across Iraq, the Levant, and the Gulf.",
    serves: 4,
    timeMinutes: 15,
    ingredients: [
      {
        item: "Soft dates (Medjool or Khudri)",
        amount: "12 whole dates",
        searchTerm: "Medjool dates",
        substitute: "Deglet Noor dates or dried figs",
      },
      {
        item: "Culinary rose water",
        amount: "2 tbsp",
        searchTerm: "Middle Eastern culinary rose water",
        substitute: "Orange blossom water (1 tbsp)",
      },
      {
        item: "Raw cane sugar or date syrup",
        amount: "3 tbsp",
        searchTerm: "date syrup silan",
        substitute: "Honey or light brown sugar",
      },
      {
        item: "Cold water & ice",
        amount: "4 cups",
        searchTerm: "filtered water",
      },
      {
        item: "Crushed pistachios & pine nuts (optional garnish)",
        amount: "2 tbsp",
        searchTerm: "raw shelled pistachios",
        substitute: "Toasted slivered almonds",
      },
    ],
    steps: [
      {
        text: "Warm 1/2 cup of water with the sugar or date syrup in a small saucepan until dissolved, then let it cool completely.",
      },
      {
        text: "Stir the culinary rose water into the cooled syrup and pour into a pitcher with the remaining cold water and ice.",
        kidFriendly: true,
      },
      {
        text: "Arrange the dates on a small brass or ceramic dish alongside the pitcher, and top each glass with a pinch of crushed pistachios.",
        kidFriendly: true,
      },
    ],
    sourceIds: ["warraq", "nasrallah"],
  },
  sikbaj: {
    id: "sikbaj",
    name: "Sikbaj (Sweet-Sour Vinegar Stew)",
    nameArabic: "سكباج",
    description:
      "A fragrant Abbasid beef or lamb stew simmered gently with wine-free grape vinegar, date syrup, warm coriander, and tender root vegetables.",
    historicalNote:
      "PLACEHOLDER [VERIFY]: Sikbaj was celebrated in Kitab al-Tabikh as the king of Abbasid dishes—prized for its balanced sweet-and-sour sauce that kept well in Baghdad's heat.",
    thenAndNow:
      "Though rarely made under its medieval name today, sikbaj is the culinary ancestor of sweet-sour stews from Spain's escabeche to Persian fesenjan.",
    serves: 4,
    timeMinutes: 75,
    ingredients: [
      {
        item: "Halal beef chuck or lamb shoulder, cubed",
        amount: "600 g (1.3 lb)",
        searchTerm: "halal butcher lamb shoulder",
        substitute: "Boneless chicken thighs or chickpeas for a plant-based version",
      },
      {
        item: "Red grape or apple cider vinegar",
        amount: "1/3 cup",
        searchTerm: "apple cider vinegar",
        substitute: "Pomegranate molasses diluted with water",
      },
      {
        item: "Date syrup (dibs)",
        amount: "3 tbsp",
        searchTerm: "Middle Eastern date syrup dibs",
        substitute: "Honey or dark brown sugar",
      },
      {
        item: "Yellow onions, sliced",
        amount: "2 medium",
        searchTerm: "yellow onions",
      },
      {
        item: "Carrots & eggplant, chunked",
        amount: "2 carrots, 1 small eggplant",
        searchTerm: "fresh eggplant carrots",
      },
      {
        item: "Ground coriander, cumin & cinnamon stick",
        amount: "1 tsp each + 1 stick",
        searchTerm: "whole cinnamon sticks ground coriander",
      },
      {
        item: "Saffron threads steeped in warm water",
        amount: "1 generous pinch",
        searchTerm: "saffron threads",
        substitute: "1/4 tsp ground turmeric for golden color",
      },
    ],
    steps: [
      {
        text: "Steep the saffron threads in 2 tablespoons of warm water and set aside to bloom.",
        kidFriendly: true,
      },
      {
        text: "Brown the meat with sliced onions in olive oil over medium heat until deeply fragrant, then add coriander, cumin, cinnamon, and 2 cups of water.",
      },
      {
        text: "Cover and simmer gently for 40 minutes until the meat begins to soften.",
      },
      {
        text: "Stir in the carrots, eggplant, vinegar, date syrup, and bloomed saffron. Simmer uncovered for 25 minutes until glossy and tender.",
      },
      {
        text: "Taste and balance the sweet-and-sour broth before serving warm with flatbread.",
        kidFriendly: true,
      },
    ],
    sourceIds: ["warraq", "nasrallah"],
  },
  "harees-lauzinaj": {
    id: "harees-lauzinaj",
    name: "Harees & Lauzinaj (Wheat Porridge & Almond Sweets)",
    nameArabic: "هريس ولوزينج",
    description:
      "Velvety slow-cooked cracked wheat and tender meat topped with spiced ghee, followed by delicate almond-filled pastries scented with rose water.",
    historicalNote:
      "PLACEHOLDER [VERIFY]: Both harees and lauzinaj appear in Ibn Sayyar al-Warraq's 10th-century compilation, where lauzinaj was praised by poets as a jewel of the Abbasid table.",
    thenAndNow:
      "Harees is still one of the most iconic Ramadan dishes across Iraq and the Gulf, often cooked in large pots and shared with neighbors before Maghrib.",
    serves: 6,
    timeMinutes: 90,
    ingredients: [
      {
        item: "Cracked wheat (harees wheat / jareesh)",
        amount: "1.5 cups, soaked",
        searchTerm: "Middle Eastern grocery harees cracked wheat",
        substitute: "Pearled barley or coarse bulgur wheat",
      },
      {
        item: "Halal lamb or chicken breast",
        amount: "500 g",
        searchTerm: "halal butcher chicken breast",
      },
      {
        item: "Clarified butter (ghee) & ground cinnamon",
        amount: "3 tbsp ghee, 1 tsp cinnamon",
        searchTerm: "ghee clarified butter",
        substitute: "Unsalted butter",
      },
      {
        item: "Finely ground blanched almonds (for lauzinaj)",
        amount: "1 cup",
        searchTerm: "blanched almond flour",
      },
      {
        item: "Thin phyllo or spring-roll pastry sheets",
        amount: "6 sheets",
        searchTerm: "phyllo pastry sheets",
        substitute: "Warm crepe wrappers",
      },
      {
        item: "Honey & rose water (for almond filling & glaze)",
        amount: "1/4 cup honey, 1 tbsp rose water",
        searchTerm: "raw honey rose water",
      },
    ],
    steps: [
      {
        text: "Soak the cracked wheat in water for at least 2 hours (or overnight), then drain.",
        kidFriendly: true,
      },
      {
        text: "Simmer the meat and soaked wheat together in 6 cups of salted water until very soft, then beat vigorously with a wooden spoon until creamy and unified.",
      },
      {
        text: "For the lauzinaj, mix ground almonds with 2 tablespoons honey and half the rose water into a fragrant marzipan-like paste.",
        kidFriendly: true,
      },
      {
        text: "Roll small ropes of almond paste inside brushed pastry sheets, slice into diamonds, and bake at 180°C (350°F) for 12–15 minutes until crisp and pale gold.",
      },
      {
        text: "Spoon the warm harees into a wide platter, drizzle with melted ghee and cinnamon, and serve the honey-glazed lauzinaj alongside for the night gathering.",
        kidFriendly: true,
      },
    ],
    sourceIds: ["warraq", "nasrallah"],
  },
};

export const JOURNEYS: Journey[] = [
  {
    id: "baghdad-950",
    title: "Baghdad, 950",
    subtitle: "City of Peace under the Abbasids",
    era: "10th century CE",
    region: "Iraq",
    status: "playable",
    kind: "journey",
    cover: "/images/baghdad-cover.png",
    fullMenu: ["dates-julab", "sikbaj", "harees-lauzinaj"],
    giving: {
      label: "Sponsor an iftar in Iraq today",
      query: "Iraq Ramadan iftar",
      fallbackUrl: "https://www.launchgood.com/discover#!?search=Iraq%20Ramadan%20iftar",
    },
    sources: [SOURCES.warraq, SOURCES.nasrallah],
    chapters: [
      {
        id: "baghdad-ch-1",
        number: 1,
        title: "The Market Before Maghrib",
        story: [
          "PLACEHOLDER: Late afternoon sunlight slants across the Karkh market quarter south of the Round City. You step past woven reed awnings where date merchants stack glossy baskets from Basra and spice sellers weigh saffron, dried limes, and Damascus rose petals on brass scales.",
          "PLACEHOLDER: The Tigris breeze carries the hum of waterwheels and the low murmur of merchants closing their ledgers before sunset. Every alley seems to lean toward the same quiet moment: the first cool sip of water and the sweetness of a date as the call to Maghrib rises over the rooftops.",
          "PLACEHOLDER: Before the lamps are lit, a young apprentice pauses beside a copper pitcher of chilled rose-water julab, deciding where to linger in the final minutes before sunset.",
        ],
        choice: {
          prompt: "Where do you spend the final minutes before Maghrib?",
          options: [
            {
              id: "spice-merchant",
              label: "Stop by the spice merchant's stall",
              scene: [
                "PLACEHOLDER: You step into the cool shade of the spice merchant's awning. He lifts the lid of a clay jar filled with dried pink rosebuds and explains how rose water from Fars travels by riverboat to perfume Baghdad's Ramadan drinks.",
                "PLACEHOLDER: Before you leave, he wraps a small pinch of dried rosebuds in oiled paper and slips it into your palm for the journey ahead.",
              ],
              souvenir: {
                id: "rosebud-packet",
                name: "Paper of Dried Rosebuds",
                description:
                  "Fragrant petals from the Karkh spice market, used to scent chilled Ramadan julab.",
                icon: "flower",
              },
            },
            {
              id: "tigris-quay",
              label: "Walk down to the Tigris riverfront",
              scene: [
                "PLACEHOLDER: You walk past the timber wharves where round reed quffa boats rock gently against the bank. Boatmen share a wooden bowl of dark Basra dates as the river turns the color of hammered copper.",
                "PLACEHOLDER: An elder hands you a smooth river pebble warmed by the sun—a quiet reminder of how the Tigris fed every orchard and kitchen in the city.",
              ],
              souvenir: {
                id: "tigris-pebble",
                name: "Tigris River Pebble",
                description:
                  "A smooth stone gathered along the quay as the sunset call echoed across the water.",
                icon: "waves",
              },
            },
          ],
        },
        reflection: {
          type: "verse",
          ref: "2:183",
          framing:
            "As the bustling Baghdad market slows for sunset, this verse reminds us that fasting is an ancient, shared invitation to mindfulness—connecting our table tonight to generations before us.",
        },
        knowVsImagined: {
          know: [
            "PLACEHOLDER [VERIFY]: The Karkh quarter was Baghdad's major commercial market district during the Abbasid era.",
            "PLACEHOLDER [VERIFY]: Ibn Sayyar al-Warraq's 10th-century Kitab al-Tabikh includes recipes for julab (rose-water syrup drinks) and notes on dates and restorative beverages.",
          ],
          imagined: [
            "The specific spice merchant, apprentice, and boatmen you encounter before sunset are fictional characters created to bring the afternoon atmosphere to life.",
            "The exact sights and conversations along the Karkh alleys on this Ramadan evening are reconstructed from historical context.",
          ],
          sourceIds: ["warraq", "nasrallah"],
        },
        dishId: "dates-julab",
      },
      {
        id: "baghdad-ch-2",
        number: 2,
        title: "The Kitchen",
        story: [
          "PLACEHOLDER: Inside the courtyard kitchen, clay braziers glow softly beneath wide tinned-copper pots. Steam rises in curls scented with toasted coriander, vinegar, and dark date syrup—the unmistakable aroma of sikbaj simmering slowly for the evening meal.",
          "PLACEHOLDER: In 10th-century Baghdad, cooking was both craft and hospitality. Cooks balanced warming and cooling ingredients with care, believing a thoughtful dish nourished both body and spirit after a long day of fasting.",
          "PLACEHOLDER: Flatbreads blister against the walls of the clay tannur oven while brass trays are polished for the table. You have a moment to choose whose side to shadow as the meal nears completion.",
        ],
        choice: {
          prompt: "Whose perspective do you follow as dinner comes together?",
          options: [
            {
              id: "follow-cook",
              label: "Stay beside the head cook at the hearth",
              scene: [
                "PLACEHOLDER: You watch the cook dip a wooden spoon into the glossy sikbaj broth, adjusting a splash of vinegar against the sweetness of date syrup. He teaches you that patience over a gentle fire is the quiet secret of every great pot.",
                "PLACEHOLDER: He gifts you a small carved cedarwood spice scoop worn smooth from years of measuring coriander and saffron.",
              ],
              souvenir: {
                id: "cedar-scoop",
                name: "Carved Cedar Spice Scoop",
                description:
                  "A pocket-sized measure from an Abbasid courtyard kitchen, faintly scented with saffron.",
                icon: "utensils",
              },
            },
            {
              id: "follow-host",
              label: "Join the host arranging the courtyard lamps",
              scene: [
                "PLACEHOLDER: You help the host light pierced brass oil lamps along the courtyard arches and set out bowls of cool water for washing hands before the meal.",
                "PLACEHOLDER: As neighbors arrive carrying small plates of herbs and bread, the host shares a folded slip of calligraphy praising generosity at the table.",
              ],
              souvenir: {
                id: "brass-lamp-charm",
                name: "Courtyard Lamp Wick",
                description:
                  "A braided cotton wick and brass holder from the host's evening hospitality preparations.",
                icon: "flame",
              },
            },
          ],
        },
        reflection: {
          type: "verse",
          ref: "7:31",
          framing:
            "In a city famed for culinary refinement, this verse anchors the kitchen in gratitude and balance—enjoying the blessings of the table without waste or excess.",
        },
        knowVsImagined: {
          know: [
            "PLACEHOLDER [VERIFY]: Sikbaj—a sweet-and-sour meat stew seasoned with vinegar, sweetener, and warm spices—is prominently featured in Kitab al-Tabikh.",
            "PLACEHOLDER [VERIFY]: Abbasid culinary literature emphasized balancing flavors and ingredients in harmony with humoral medicine and hospitality.",
          ],
          imagined: [
            "The household courtyard, the dialogue with the head cook, and the host's lamp-lighting ritual are imagined scenes grounded in Abbasid domestic life.",
          ],
          sourceIds: ["warraq", "nasrallah"],
        },
        dishId: "sikbaj",
      },
      {
        id: "baghdad-ch-3",
        number: 3,
        title: "The Night Gathering",
        story: [
          "PLACEHOLDER: Night settles cool and indigo over Baghdad. After evening prayers, lanterns sway in the courtyard as relatives, scholars, and neighbors gather on woven carpets for conversation, poetry, and late-night warmth.",
          "PLACEHOLDER: A wide platter of steaming harees arrives first—cracked wheat and tender meat beaten until velvety, crowned with melted ghee and cinnamon. Soon after, small trays of diamond-cut lauzinaj glisten with honey and rose water.",
          "PLACEHOLDER: Stories stretch gently toward the quiet hours before suhoor. Before your journey in Baghdad closes, you decide where to sit during the night gathering.",
        ],
        choice: {
          prompt: "Where do you pull up a cushion for the night gathering?",
          options: [
            {
              id: "storytellers-circle",
              label: "Sit near the poets and storytellers",
              scene: [
                "PLACEHOLDER: You settle beside a circle reciting verses about almond sweets, desert moons, and travelers returning home. Laughter rises softly between verses as cups of spiced tea pass from hand to hand.",
                "PLACEHOLDER: A scribe offers you a reed pen nib trimmed cleanly for copying a favorite line into your Safarnama.",
              ],
              souvenir: {
                id: "reed-pen",
                name: "Scribe's Reed Pen",
                description:
                  "A hand-cut qalam from a Baghdad night gathering, ready for recording travel memories.",
                icon: "feather",
              },
            },
            {
              id: "courtyard-stargazers",
              label: "Step up to the rooftop to watch the crescent moon",
              scene: [
                "PLACEHOLDER: From the flat mud-brick roof, Baghdad's lanterns shimmer like a second sky mirrored below. An astronomer points out the constellations travelers follow across caravan routes.",
                "PLACEHOLDER: He hands you a small brass star-disk etched with the compass points—a keepsake for every city still ahead of you.",
              ],
              souvenir: {
                id: "star-disk",
                name: "Brass Star Compass",
                description:
                  "A tiny engraved astrolabe token gifted beneath Baghdad's Ramadan night sky.",
                icon: "compass",
              },
            },
          ],
        },
        reflection: {
          type: "verse",
          ref: "2:185",
          framing:
            "As the final chapter of Baghdad closes under a quiet night sky, this verse celebrates Ramadan as a month of guidance, ease, and deep gratitude.",
        },
        knowVsImagined: {
          know: [
            "PLACEHOLDER [VERIFY]: Both harees (slow-cooked wheat and meat porridge) and lauzinaj (almond paste sweets) are documented in 10th-century Abbasid cookbooks.",
            "PLACEHOLDER [VERIFY]: Harees remains a signature Ramadan dish in Iraq and across the Arabian Gulf today.",
          ],
          imagined: [
            "The specific rooftop astronomer, poets' circle, and late-night gathering dialogue are narrative scenes imagining how families and neighbors shared Ramadan nights in 950 CE.",
          ],
          sourceIds: ["warraq", "nasrallah"],
        },
        dishId: "harees-lauzinaj",
      },
    ],
  },
  {
    id: "cordoba-970",
    title: "Córdoba, 970",
    subtitle: "Courtyards of Orange Blossom in Al-Andalus",
    era: "10th century CE",
    region: "Al-Andalus (Spain)",
    status: "locked",
    kind: "journey",
    cover: "/images/cordoba-cover.png",
    chapters: [],
    fullMenu: [],
    giving: {
      label: "Support families in the Mediterranean",
      query: "Ramadan iftar food",
      fallbackUrl: "https://www.launchgood.com/discover#!?search=Ramadan%20iftar",
    },
    sources: [],
  },
  {
    id: "little-baker-cairo",
    title: "The Little Baker of Cairo",
    subtitle: "A Story Time read-aloud for young travelers & little hands",
    era: "Fatimid & Mamluk Cairo",
    region: "Egypt",
    status: "locked",
    kind: "storytime",
    cover: "/images/cairo-storytime-cover.png",
    chapters: [],
    fullMenu: [],
    giving: {
      label: "Sponsor an iftar for children in Egypt",
      query: "Egypt Ramadan iftar",
      fallbackUrl: "https://www.launchgood.com/discover#!?search=Egypt%20Ramadan%20iftar",
    },
    sources: [],
  },
  {
    id: "ramadan-route",
    title: "The Ramadan Route",
    subtitle: "30 nights across the Muslim world, from Fez to Samarkand",
    era: "Across the Centuries",
    region: "Global Caravan Trail",
    status: "locked",
    kind: "route",
    cover: "/images/ramadan-route-cover.png",
    chapters: [],
    fullMenu: [],
    giving: {
      label: "Sponsor iftars along the Ramadan Route",
      query: "Ramadan iftar around the world",
      fallbackUrl: "https://www.launchgood.com/discover#!?search=Ramadan%20iftar",
    },
    sources: [],
  },
];

export function getJourneyById(id: string): Journey | undefined {
  return JOURNEYS.find((j) => j.id === id);
}

export function getChapterById(
  journeyId: string,
  chapterId: string
): { journey: Journey; chapter: Chapter } | undefined {
  const journey = getJourneyById(journeyId);
  if (!journey) return undefined;
  const chapter = journey.chapters.find((c) => c.id === chapterId);
  if (!chapter) return undefined;
  return { journey, chapter };
}

export function getDishById(id: string): Dish | undefined {
  return DISHES[id];
}
