// /content/journeys.ts
// Safr — all journey, chapter, codex, dish and source content.
//
// CONVENTIONS
// - Inline glossary terms use {{word|meaning}} inside story text.
//   The UI should render `word` as tappable and show `meaning` on tap.
// - Codex entries with verified: false still need checking against the named source.
//   In production, render unverified entries only if you've confirmed them,
//   or move their claims into the chapter's `imagined` list.
// - Quran text is NEVER stored here. Only verse keys; text + translation come
//   from the Quran Foundation API at runtime.

// ───────────────────────── Types ─────────────────────────

export type Source = {
  id: string;
  title: string;
  author?: string;
  note?: string;
};

export type CodexEntry = {
  id: string;
  title: string;
  body: string;
  sourceIds: string[];
  unlock: "all" | string; // "all" or a choice option id
  verified: boolean;
};

export type Souvenir = {
  id: string;
  name: string;
  description: string;
  icon: string; // emoji placeholder until illustrated
};

export type ChoiceOption = {
  id: string;
  label: string;
  scene: string[];
  souvenir: Souvenir;
};

export type Chapter = {
  id: string;
  number: number;
  title: string;
  setting: string;
  story: string[];
  choice: { prompt: string; options: ChoiceOption[] };
  closing: string[];
  reflection: { type: "verse" | "hadith"; ref: string; summary: string; framing: string };
  codex: CodexEntry[];
  imagined: string[];
  dishIds: string[];
  closingGift?: { title: string; description: string }; // e.g. Nur's letter
};

export type Ingredient = {
  item: string;
  amount: string;
  searchTerm: string;
  substitute?: string;
};

export type Step = { text: string; kidFriendly?: boolean };

export type Dish = {
  id: string;
  name: string;
  nameArabic?: string;
  description: string;
  serves: string;
  time: string;
  kidFriendly: boolean;
  ingredients: Ingredient[];
  steps: Step[];
  note?: string;
  sourceIds: string[];
};

export type Journey = {
  id: string;
  title: string;
  subtitle: string;
  era: string;
  region: string;
  status: "playable" | "locked";
  kind: "journey" | "storytime" | "route";
  cover: string;
  guide?: { name: string; description: string };
  chapters: Chapter[];
  fullMenu: { title: string; dishIds: string[]; shareLine: string };
  giving?: { label: string; query: string; fallbackUrl: string };
  teaser?: string;
};

// ───────────────────────── Sources ─────────────────────────

export const sources: Source[] = [
  {
    id: "kitab-al-tabikh",
    title: "Kitab al-Tabikh (The Book of Cookery)",
    author: "Ibn Sayyar al-Warraq (10th c.)",
    note: "English translation: Nawal Nasrallah, Annals of the Caliphs' Kitchens (Brill, 2007).",
  },
  { id: "tarikh-baghdad", title: "Tarikh Baghdad", author: "al-Khatib al-Baghdadi (11th c.)" },
  { id: "kitab-al-buldan", title: "Kitab al-Buldan", author: "al-Ya'qubi (9th c.)" },
  { id: "muruj", title: "Muruj al-Dhahab (Meadows of Gold)", author: "al-Mas'udi (10th c.)" },
  { id: "abu-dawud", title: "Sunan Abu Dawud" },
  { id: "tirmidhi", title: "Jami' al-Tirmidhi" },
  { id: "bukhari", title: "Sahih al-Bukhari" },
  { id: "ibn-jubayr", title: "Rihla", author: "Ibn Jubayr (12th c.)" },
];

// ───────────────────────── Dishes ─────────────────────────

export const dishes: Dish[] = [
  {
    id: "dates-julab",
    name: "Dates & Julab",
    nameArabic: "جلاب",
    description: "A rose-water cooler, served with dates to break the fast.",
    serves: "4",
    time: "10 min + chilling",
    kidFriendly: true,
    ingredients: [
      { item: "Water (for syrup)", amount: "1 cup", searchTerm: "" },
      { item: "Sugar", amount: "½ cup", searchTerm: "sugar", substitute: "Honey or date syrup" },
      { item: "Rose water", amount: "2–3 tbsp, to taste", searchTerm: "rose water", substitute: "Orange blossom water" },
      { item: "Cold water and ice", amount: "4 cups", searchTerm: "" },
      { item: "Saffron or cardamom (optional)", amount: "A pinch / a few pods", searchTerm: "saffron" },
      { item: "Dates", amount: "To serve", searchTerm: "Medjool dates" },
    ],
    steps: [
      { text: "Warm 1 cup water with the sugar until it dissolves. Add saffron or cardamom if using." },
      { text: "Let it cool, then stir in the rose water. Brands vary in strength, so taste as you go.", kidFriendly: true },
      { text: "Pour 2–3 tbsp syrup into each glass and top with cold water and ice.", kidFriendly: true },
      { text: "Serve with dates. Break your fast with a date first.", kidFriendly: true },
    ],
    sourceIds: ["kitab-al-tabikh"],
  },
  {
    id: "sikbaj",
    name: "Sikbaj",
    nameArabic: "سكباج",
    description: "A sweet-and-sour stew of meat with vinegar and date syrup: the queen of Baghdad's stews.",
    serves: "4–6",
    time: "2 hrs (mostly hands-off)",
    kidFriendly: false,
    ingredients: [
      { item: "Lamb shoulder or beef chuck, cubed", amount: "1 kg", searchTerm: "halal lamb shoulder", substitute: "Chicken thighs (shorter simmer)" },
      { item: "Onions, sliced", amount: "2", searchTerm: "onions" },
      { item: "Carrots, chunked", amount: "2", searchTerm: "carrots" },
      { item: "Eggplant, cubed", amount: "1", searchTerm: "eggplant" },
      { item: "Oil or ghee", amount: "2 tbsp", searchTerm: "ghee" },
      { item: "Ground coriander", amount: "2 tsp", searchTerm: "ground coriander" },
      { item: "Cinnamon stick", amount: "1", searchTerm: "cinnamon sticks" },
      { item: "Saffron", amount: "A pinch", searchTerm: "saffron" },
      { item: "Salt and pepper", amount: "To taste", searchTerm: "" },
      { item: "Apple cider or date vinegar", amount: "⅓ cup", searchTerm: "date vinegar", substitute: "Apple cider vinegar" },
      { item: "Date syrup", amount: "⅓ cup", searchTerm: "date syrup", substitute: "Honey or brown sugar" },
      { item: "Dried figs or raisins", amount: "A handful", searchTerm: "dried figs" },
      { item: "Blanched almonds", amount: "A handful", searchTerm: "blanched almonds" },
    ],
    steps: [
      { text: "Brown the meat in oil with a little salt, then add the onions and cook until soft." },
      { text: "Add the coriander, cinnamon and saffron. Cover with water and simmer for 1 hour.", kidFriendly: true },
      { text: "Add the carrots, eggplant and figs. Simmer for 30 minutes." },
      { text: "Stir in the vinegar and date syrup. Simmer for 15 minutes, then taste: sour first, then sweet. Adjust like Umm Salim." },
      { text: "Toast the almonds and scatter them on top.", kidFriendly: true },
    ],
    note: "Medieval recipes often used wine vinegar. We suggest apple cider or date vinegar so every family can cook it comfortably.",
    sourceIds: ["kitab-al-tabikh"],
  },
  {
    id: "harees",
    name: "Harees",
    nameArabic: "هريس",
    description: "Wheat and meat slow-cooked until smooth: still a Ramadan staple more than a thousand years later.",
    serves: "6",
    time: "Soak overnight + 3 hrs (or 1 hr pressure cooker)",
    kidFriendly: true,
    ingredients: [
      { item: "Whole wheat berries or pearled wheat, soaked overnight", amount: "1½ cups", searchTerm: "whole wheat berries", substitute: "Bulgur (shorter cook, less traditional)" },
      { item: "Bone-in chicken or lamb", amount: "500 g", searchTerm: "halal bone-in chicken" },
      { item: "Cinnamon stick", amount: "1", searchTerm: "cinnamon sticks" },
      { item: "Salt", amount: "To taste", searchTerm: "" },
      { item: "Ghee", amount: "To serve", searchTerm: "ghee" },
      { item: "Ground cinnamon (and sugar, optional)", amount: "To serve", searchTerm: "ground cinnamon" },
    ],
    steps: [
      { text: "Simmer the meat with the cinnamon stick and salt in plenty of water until it falls apart. Remove the bones." },
      { text: "Add the drained wheat. Cook low and slow, stirring often, until very soft (2–3 hrs, or 45–60 min in a pressure cooker)." },
      { text: "Beat with a wooden spoon, or pulse briefly with a hand blender, until smooth and stretchy. Take turns: arms ache, just like in the story.", kidFriendly: true },
      { text: "Serve with a pool of melted ghee and a dusting of cinnamon. Some Gulf families add a little sugar.", kidFriendly: true },
    ],
    sourceIds: ["kitab-al-tabikh"],
  },
  {
    id: "lauzinaj",
    name: "Lauzinaj",
    nameArabic: "لوزينج",
    description: "Almond paste rolled in paper-thin pastry and soaked in rose syrup.",
    serves: "~16 pieces",
    time: "30 min",
    kidFriendly: true,
    ingredients: [
      { item: "Ground almonds", amount: "1 cup", searchTerm: "ground almonds" },
      { item: "Sugar (filling)", amount: "½ cup", searchTerm: "sugar" },
      { item: "Rose water (filling)", amount: "2 tbsp", searchTerm: "rose water" },
      { item: "Phyllo pastry", amount: "6 sheets", searchTerm: "phyllo pastry", substitute: "Spring roll wrappers" },
      { item: "Melted butter", amount: "For brushing", searchTerm: "butter" },
      { item: "Syrup: sugar, water, rose water", amount: "½ cup / ¼ cup / 1 tbsp", searchTerm: "rose water" },
    ],
    steps: [
      { text: "Mix the ground almonds, sugar and rose water into a paste.", kidFriendly: true },
      { text: "Brush a phyllo sheet with butter, lay a line of filling along one edge, roll into a thin log and cut into pieces.", kidFriendly: true },
      { text: "Bake at 180°C / 350°F for 15–18 minutes, until golden." },
      { text: "Simmer the syrup ingredients for 3 minutes and pour over the warm pastries. Let them soak." },
    ],
    note: "Phyllo stands in for the paper-thin bread of the medieval recipe.",
    sourceIds: ["kitab-al-tabikh"],
  },
];

// ───────────────────────── Journeys ─────────────────────────

export const journeys: Journey[] = [
  {
    id: "baghdad-950",
    title: "Baghdad, 950",
    subtitle: "Ramadan in the City of Peace",
    era: "10th century CE · Abbasid era",
    region: "Iraq",
    status: "playable",
    kind: "journey",
    cover: "/images/baghdad-cover.png",
    guide: {
      name: "Nur",
      description: "A spice merchant's daughter from al-Karkh, with ink-stained fingers and strong opinions.",
    },
    fullMenu: {
      title: "An Iftar in Baghdad",
      dishIds: ["dates-julab", "sikbaj", "harees", "lauzinaj"],
      shareLine: "Tonight our family ate like it's 950 in Baghdad.",
    },
    giving: {
      label: "Families in Iraq are fasting tonight too. Sponsor an iftar.",
      query: "Iraq iftar Ramadan food",
      fallbackUrl: "https://www.launchgood.com",
    },
    chapters: [
      // ─────────── Chapter 1 ───────────
      {
        id: "baghdad-1",
        number: 1,
        title: "The Market Before Maghrib",
        setting: "Baghdad · Ramadan · around 950 CE",
        story: [
          "The sun is low over the Tigris, and the whole city smells like it's waiting.",
          "You arrive in al-Karkh, Baghdad's great market quarter, in the last hour before sunset. The lanes are narrow and loud. Porters shoulder sacks of grain, boatmen shout from the river, and a boy is chasing a runaway goat between the stalls. Everyone is fasting, and everyone is a little impatient.",
          "A girl with ink-stained fingers steps into your path. \"You're lost,\" she says. It isn't a question. \"I'm Nur. My father sells spices. Stay close. The market goes mad right before {{maghrib|the sunset prayer, when the fast ends}}.\"",
          "She isn't wrong. The spice sellers are calling out cumin, coriander, cinnamon from far away, and saffron worth more than its weight in silver. Bakers pull flatbreads from clay ovens. Sellers fan sweating jugs of water and rose syrup, and the scent follows you down the lane.",
          "\"Everyone buys a little something on the way home,\" Nur says. \"Dates, always. The Prophet ﷺ broke his fast with dates, so we do too.\"",
          "This city is barely two hundred years old. It was founded as {{Madinat al-Salam|the City of Peace}}, and it has grown into one of the largest cities on earth. People come here for its scholars, its paper, its books and its kitchens.",
          "Nur tugs your sleeve. \"You have time for one stop before the call to prayer. Where do you want to go?\"",
        ],
        choice: {
          prompt: "Where do you spend the last hour?",
          options: [
            {
              id: "baghdad-1-dates",
              label: "Follow Nur's father to the date sellers by the river",
              scene: [
                "The date stalls line the river, stacked with dates from the palm groves of the south: some sticky and black, some golden, some still on the branch.",
                "Nur's father argues cheerfully with a seller about which are sweetest, then presses three into your palm. \"For when you hear the {{adhan|the call to prayer}},\" he says. \"Not one second before.\"",
              ],
              souvenir: {
                id: "basra-date-stone",
                name: "A date stone from Basra",
                description: "Plant me and wait a few years.",
                icon: "🌴",
              },
            },
            {
              id: "baghdad-1-books",
              label: "Follow Nur to the booksellers' market",
              scene: [
                "Nur's real love isn't spices. It's the {{Suq al-Warraqin|the market of paper-sellers and copyists}}. Shops overflow with books on law, poetry, medicine and the stars.",
                "In one stall a copyist bends over a page, writing out recipes: stews, sweets and drinks from the kitchens of caliphs. \"Someone should write all the food down,\" Nur whispers, \"so people a thousand years from now know what we ate.\"",
              ],
              souvenir: {
                id: "baghdad-paper",
                name: "A scrap of Baghdad paper",
                description: "Still smelling of ink.",
                icon: "📜",
              },
            },
          ],
        },
        closing: [
          "Then it comes: the adhan, rising from one minaret, then another, until the whole city is singing it. The market goes still. Hands reach for dates and water. Nur grins at you over her cup.",
          "\"{{Allahumma laka sumtu|O God, for You I fasted}},\" she says. \"Now, drink something before you fall over.\"",
        ],
        reflection: {
          type: "verse",
          ref: "2:183",
          summary: "Fasting is prescribed for you as it was for those before you.",
          framing:
            "Nur's city is gone, but this verse connects her iftar to yours. Every fasting person in history has heard the same call and reached for the same first sip.",
        },
        codex: [
          {
            id: "codex-city-of-peace",
            title: "The City of Peace",
            body: "In 762, the Abbasid caliph al-Mansur founded a new capital on the Tigris and named it Madinat al-Salam, the City of Peace. Its heart was a perfectly round walled city with four gates facing the roads to Kufa, Basra, Khurasan and Syria. Within a century it was one of the largest cities in the world.",
            sourceIds: ["tarikh-baghdad"],
            unlock: "all",
            verified: false,
          },
          {
            id: "codex-al-karkh",
            title: "al-Karkh, the Market Quarter",
            body: "The Round City was built for the caliph's court, not for crowds. Al-Mansur moved the markets outside its walls to al-Karkh, south of the city, which grew into Baghdad's busiest commercial district.",
            sourceIds: ["kitab-al-buldan"],
            unlock: "all",
            verified: false, // verify the reason given for the move
          },
          {
            id: "codex-dates-first",
            title: "Dates First",
            body: "Anas ibn Malik reported that the Prophet ﷺ broke his fast with fresh dates before praying. If there were none, he had dried dates, and if there were none of those, a few sips of water. Families around the world still open their fast the same way.",
            sourceIds: ["abu-dawud", "tirmidhi"],
            unlock: "all",
            verified: false,
          },
          {
            id: "codex-julab-julep",
            title: "Why Julab Became Julep",
            body: "The Persian gul-ab means rose water. In Arabic it became julab, a sweet syrup drink, and it travelled into medieval Latin and on into English as julep. Long before the mint julep, there was Baghdad's rose cooler.",
            sourceIds: [],
            unlock: "all",
            verified: false,
          },
          {
            id: "codex-palms-of-south",
            title: "The Palms of the South",
            body: "Southern Iraq, around Basra, was famous for its vast date groves. Dates fed rich and poor alike, and were traded far beyond Iraq.",
            sourceIds: [],
            unlock: "baghdad-1-dates",
            verified: false,
          },
          {
            id: "codex-the-copyist",
            title: "The Copyist",
            body: "Around this time, a man named Ibn Sayyar al-Warraq compiled the Kitab al-Tabikh, the oldest surviving Arabic cookbook. It gathers hundreds of recipes from the kitchens of the Abbasid elite, including dishes credited to caliphs and to Ibrahim ibn al-Mahdi, a prince famous as a poet, singer and gourmet. \"Al-Warraq\" means \"the paper man\": a copyist or bookseller.",
            sourceIds: ["kitab-al-tabikh"],
            unlock: "baghdad-1-books",
            verified: false, // verify recipe count and attributions
          },
        ],
        imagined: [
          "Nur, her father and the goat are invented.",
          "The copyist in the booksellers' market is imagined. We know the period's great cookbook was compiled by Ibn Sayyar al-Warraq, but not where or how he worked.",
          "The exact prices, cries and stalls of the market are reconstructed, not recorded.",
        ],
        dishIds: ["dates-julab"],
      },

      // ─────────── Chapter 2 ───────────
      {
        id: "baghdad-2",
        number: 2,
        title: "The Kitchen",
        setting: "Baghdad · Ramadan · around 950 CE",
        story: [
          "Nur's family has been invited to iftar at the house of Abu Yusuf, a cloth merchant who has done very well for himself. Very well. Nur has warned you twice not to stare at his carpets.",
          "The house rises around a courtyard with a fountain and a fig tree. Lamps are already being lit, though the sun hasn't set. Servants hurry past with covered dishes, and the smell drifting from the back of the house makes your stomach growl so loudly that Nur pretends not to know you.",
          "\"That's sikbaj,\" she whispers, eyes closed. \"Meat stewed in vinegar and honey. Abu Yusuf's cook makes it every Ramadan. People talk about it all year.\"",
          "Through a doorway you see the kitchen: the heat of a clay {{tannur|clay bread oven}}, copper pots on charcoal, bundles of herbs hanging from the beams. A broad woman with a ladle commands the room like a general.",
          "Meanwhile, from the courtyard, you hear laughter. Abu Yusuf's guests have begun telling stories while they wait for maghrib. Someone is reciting poetry, and it sounds like it's about food.",
          "Nur looks at the kitchen, then at the courtyard, then at you. \"Well?\"",
        ],
        choice: {
          prompt: "Where do you wait for maghrib?",
          options: [
            {
              id: "baghdad-2-kitchen",
              label: "Slip into the kitchen",
              scene: [
                "The cook is called Umm Salim, and she does not like visitors. But Nur's father once found her saffron when no one else could, so you're allowed to stand in the corner and not touch anything.",
                "She tastes the sikbaj and frowns. A splash more vinegar. A spoon of date syrup. She tastes again and nods once. \"Sour first, then sweet,\" she says. \"Like fasting. Hard in the afternoon, beautiful at sunset.\"",
                "She makes the cook's boy wash his hands again before he carries the dish out.",
              ],
              souvenir: {
                id: "dried-coriander",
                name: "A sprig of dried coriander",
                description: "From the beams of Umm Salim's kitchen.",
                icon: "🌿",
              },
            },
            {
              id: "baghdad-2-courtyard",
              label: "Join the guests in the courtyard",
              scene: [
                "The guests sit on cushions around the fountain. An old man is telling a story everyone has heard before and no one minds hearing again: a few years ago, the caliph himself gathered his companions and asked them to recite verses about the finest dishes.",
                "\"And one poet,\" the old man says, raising a finger, \"praised sikbaj so beautifully that the caliph called for it to be served on the spot!\" The guests roar. Someone tries to improvise a poem about Abu Yusuf's stew and fails badly.",
              ],
              souvenir: {
                id: "sikbaj-poem",
                name: "A poem about sikbaj",
                description: "Scribbled on the back of a receipt by a guest who insists it's brilliant.",
                icon: "✒️",
              },
            },
          ],
        },
        closing: [
          "The adhan comes. Dates first, water, then prayer, then everyone sits. When the sikbaj arrives, glossy and dark and smelling of vinegar and honey and spice, the whole room goes quiet for a moment.",
          "Abu Yusuf raises his hands. \"{{Bismillah|In the name of God}}.\"",
          "Nur leans over. \"Don't eat too fast,\" she warns. \"There's more coming. There's always more coming.\"",
        ],
        reflection: {
          type: "verse",
          ref: "7:31",
          summary: "Eat and drink, but do not be excessive.",
          framing:
            "Abu Yusuf's table is generous, and Islam celebrates that. But the same verse that invites us to eat asks for balance. A good iftar feeds the body without forgetting the fast.",
        },
        codex: [
          {
            id: "codex-sikbaj",
            title: "Sikbaj, Queen of Stews",
            body: "Sikbaj comes from Persian: sik (vinegar) and ba (stew). This sweet-and-sour dish of meat cooked with vinegar and sweetened with honey or date syrup was one of the most celebrated dishes of Abbasid Baghdad. Medieval cookbooks give many versions.",
            sourceIds: ["kitab-al-tabikh"],
            unlock: "all",
            verified: false,
          },
          {
            id: "codex-world-kitchen",
            title: "A Kitchen Fed by the World",
            body: "Baghdad's kitchens drew on a trade network stretching from China and India to Africa and the Mediterranean. Spices came up through the port of Basra, and recipes called freely for saffron, cinnamon, galangal and more.",
            sourceIds: ["kitab-al-tabikh"],
            unlock: "all",
            verified: false,
          },
          {
            id: "codex-clean-hands",
            title: "Clean Hands, Clean Pots",
            body: "Medieval Arabic cookbooks didn't only give recipes. They also told cooks to keep their nails trimmed, their pots scrubbed and their hands washed.",
            sourceIds: ["kitab-al-tabikh"],
            unlock: "baghdad-2-kitchen",
            verified: false, // verify this appears in al-Warraq specifically
          },
          {
            id: "codex-banquet-of-poems",
            title: "The Banquet of Poems",
            body: "The historian al-Mas'udi records that Caliph al-Mustakfi (r. 944–946) once gathered companions and asked them to recite poems about food. Their verses described dishes in loving detail, including sikbaj.",
            sourceIds: ["muruj"],
            unlock: "baghdad-2-courtyard",
            verified: false, // verify the sikbaj detail
          },
        ],
        imagined: [
          "Abu Yusuf, Umm Salim and the guests are invented.",
          "The old man's story is a retelling inspired by al-Mas'udi's account, not a quote.",
          "The exact recipe in this house is our adaptation.",
        ],
        dishIds: ["sikbaj"],
      },

      // ─────────── Chapter 3 ───────────
      {
        id: "baghdad-3",
        number: 3,
        title: "The Night Gathering",
        setting: "Baghdad · Ramadan · around 950 CE",
        story: [
          "After iftar, Baghdad doesn't sleep. It wakes up.",
          "You walk with Nur's family to the mosque for {{taraweeh|the extra night prayers of Ramadan}}. Lamps hang in rows, and the long prayer feels like the whole city breathing together. When you step back out, the streets are full: children running, neighbours talking in doorways, sellers of sweets doing better business now than all day.",
          "On Nur's street, something is happening around a huge copper pot. Her neighbour, Umm Hasan, has been cooking {{harisa|wheat and meat slow-cooked until smooth}} since the afternoon: whole wheat and meat that will cook all night and be beaten smooth. Half the street will eat it. Half the street, it seems, is also helping.",
          "\"This is my favourite part of Ramadan,\" Nur says, and she means it. \"Not the food. Well, the food. But everyone together.\"",
          "Somewhere a man is selling lauzinaj, little almond pastries soaked in syrup, and Nur's little brother has already sticky-fingered three of them.",
          "Umm Hasan spots you. \"You! Strong arms? Come stir.\" Across the street, Nur's grandmother is pulling her shawl on. \"I'm going down to the river to see the lamps on the bridge,\" she says. \"Who's coming?\"",
        ],
        choice: {
          prompt: "How do you spend the night?",
          options: [
            {
              id: "baghdad-3-harisa",
              label: "Stay and help with the harisa",
              scene: [
                "The pot is heavy, the paddle heavier. You take turns with the neighbourhood boys, beating the wheat and meat as it thickens, while Umm Hasan supervises from a stool and tells everyone they're doing it wrong.",
                "Hours pass in stories and steam. By the time it's smooth, your arms ache, and you understand why nobody makes harisa alone.",
              ],
              souvenir: {
                id: "stirring-paddle",
                name: "A wooden stirring paddle",
                description: "Worn smooth by a hundred Ramadans.",
                icon: "🥄",
              },
            },
            {
              id: "baghdad-3-river",
              label: "Walk to the river with Nur's grandmother",
              scene: [
                "At the river, the bridge of boats sways gently, lashed together across the Tigris. Lanterns glow on the water and along both banks.",
                "Nur's grandmother tells you about the Ramadans of her childhood, about her own grandmother, and about how this city has changed and not changed at all. \"Cities fall,\" she says. \"Caliphs come and go. But people will always break their fast together. Remember that.\"",
              ],
              souvenir: {
                id: "clay-lamp",
                name: "A small clay lamp",
                description: "Bought from a seller on the riverbank.",
                icon: "🪔",
              },
            },
          ],
        },
        closing: [
          "Late in the night, before {{suhur|the pre-dawn meal before the fast}}, Nur finds you. She presses a folded sheet of paper into your hands. Real Baghdad paper, the good kind.",
          "\"I wrote it all down,\" she says. \"The julab, Umm Salim's sikbaj, the harisa. So you don't forget us.\"",
          "You open it. Her handwriting is messy and her ink has smudged, but every recipe is there.",
          "\"Wherever you go next,\" Nur says, \"write it down too.\"",
          "Your Safarnama has its first page.",
        ],
        reflection: {
          type: "verse",
          ref: "2:185",
          summary: "The month of Ramadan, in which the Quran was revealed.",
          framing:
            "Baghdad's nights in Ramadan were full of prayer, food and neighbours, because the month itself is a gift. Nur's city is gone, but the month she loved comes back every year, to you.",
        },
        codex: [
          {
            id: "codex-harisa-harees",
            title: "Harisa → Harees",
            body: "Harisa, wheat and meat cooked for hours and beaten smooth, appears in the Kitab al-Tabikh. Its descendants are still eaten today: harees is a Ramadan staple in Iraq and the Gulf, and relatives of the dish appear from South Asia's haleem to Armenia's harissa.",
            sourceIds: ["kitab-al-tabikh"],
            unlock: "all",
            verified: false, // verify lineage claims
          },
          {
            id: "codex-lauzinaj",
            title: "Lauzinaj",
            body: "From lawz (almond): delicate rolls of almond paste wrapped in paper-thin bread and drenched in syrup or rose water. Abbasid poets wrote verses praising it.",
            sourceIds: ["kitab-al-tabikh"],
            unlock: "all",
            verified: false,
          },
          {
            id: "codex-taraweeh",
            title: "Taraweeh",
            body: "The night prayers of Ramadan. The Prophet ﷺ prayed them on some nights with companions. Caliph Umar ibn al-Khattab later gathered people to pray them together behind one imam, and the practice continues in mosques worldwide.",
            sourceIds: ["bukhari"],
            unlock: "all",
            verified: false,
          },
          {
            id: "codex-many-hands",
            title: "Many Hands",
            body: "Harisa takes so long to cook and beat that, in many places, it's made in big shared pots and handed out to neighbours and the poor, especially in Ramadan.",
            sourceIds: [],
            unlock: "baghdad-3-harisa",
            verified: false,
          },
          {
            id: "codex-bridges-of-boats",
            title: "The Bridges of Boats",
            body: "Baghdad's two banks of the Tigris were linked by pontoon bridges: boats lashed together with a walkway across them. Medieval travellers, like Ibn Jubayr in the 12th century, described them.",
            sourceIds: ["ibn-jubayr"],
            unlock: "baghdad-3-river",
            verified: false,
          },
        ],
        imagined: [
          "Umm Hasan, Nur's grandmother, the street gathering and Nur's letter are invented.",
          "The lamps on the bridge are an imagined scene.",
        ],
        dishIds: ["harees", "lauzinaj"],
        closingGift: {
          title: "Nur's Letter",
          description:
            "A handwritten page of every recipe from Baghdad. It becomes the first page of your Safarnama.",
        },
      },
    ],
  },

  // ─────────── Locked teasers ───────────
  {
    id: "cordoba-1000",
    title: "Córdoba, 1000",
    subtitle: "Gardens, scholars and the kitchens of al-Andalus",
    era: "11th century CE · Umayyad al-Andalus",
    region: "Spain",
    status: "locked",
    kind: "journey",
    cover: "/images/cordoba-cover.png",
    chapters: [],
    fullMenu: { title: "An Iftar in Córdoba", dishIds: [], shareLine: "" },
    teaser: "Coming soon: a journey west to the orange groves of al-Andalus.",
  },
  {
    id: "storytime-cairo-baker",
    title: "The Little Baker of Cairo",
    subtitle: "A Story Time journey for little travellers",
    era: "Story Time",
    region: "Egypt",
    status: "locked",
    kind: "storytime",
    cover: "/images/cairo-storytime-cover.png",
    chapters: [],
    fullMenu: { title: "", dishIds: [], shareLine: "" },
    teaser: "Read-aloud stories and recipes little hands can help with.",
  },
  {
    id: "ramadan-route",
    title: "The Ramadan Route",
    subtitle: "30 nights across the Muslim world",
    era: "Seasonal route",
    region: "Worldwide",
    status: "locked",
    kind: "route",
    cover: "/images/ramadan-route-cover.png",
    chapters: [],
    fullMenu: { title: "", dishIds: [], shareLine: "" },
    teaser: "One stop every night of Ramadan, from Baghdad to Timbuktu to Delhi.",
  },
];

// ───────────────────────── Lookup Helpers ─────────────────────────

export function getJourneyById(id: string): Journey | undefined {
  return journeys.find((j) => j.id === id);
}

export function getChapterById(
  journeyId: string,
  chapterId: string,
): { journey: Journey; chapter: Chapter } | undefined {
  const journey = getJourneyById(journeyId);
  if (!journey) return undefined;
  const chapter = journey.chapters.find((c) => c.id === chapterId);
  if (!chapter) return undefined;
  return { journey, chapter };
}

export function getDishById(id: string): Dish | undefined {
  return dishes.find((d) => d.id === id);
}

export function getSourceById(id: string): Source | undefined {
  return sources.find((s) => s.id === id);
}
