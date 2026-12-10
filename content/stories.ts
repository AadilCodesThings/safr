// Safr Stories: real Muslim families in Canada, in their own words.
//
// RULES
// - Only real people, with their consent. Set `consent: true` only once the person
//   has agreed to their words, name and photo appearing in Safr. Stories without
//   consent are never shown.
// - Their words, lightly edited. Don't invent quotes.
// - First name (or what they choose) and cities only. No surnames unless they ask.
// - Photos go in artifacts/safr/public/stories/ (e.g. /stories/amina.jpg).
// - SAMPLE stories (sample: true) are invented composites to show the format. They are
//   always labelled as samples on screen, use illustrations instead of photos, and
//   should be replaced by real stories as families share them.

export type SafrStory = {
  id: string; // url slug, e.g. "amina-mississauga"
  name: string; // "Amina" or "The Rahman family"
  from: string; // "Lahore, Pakistan"
  now: string; // "Mississauga, Ontario"
  arrived?: string; // "2004"
  photo?: string; // "/stories/amina.jpg" (real stories only)
  palette?: { top: string; bottom: string; ink: string }; // illustration colours for samples
  photoAlt: string;
  pullQuote: string; // one line for the card
  story: string[]; // paragraphs, in their words
  dish: {
    name: string; // "Haleem with a maple twist"
    nameOriginal?: string; // in the original script, if they'd like it shown
    fusion: string; // one line: what changed in Canada
    ingredients?: string[];
    steps?: string[];
  };
  consent: boolean;
  sample?: boolean; // invented example, always labelled on screen
};

export const stories: SafrStory[] = [
  // ── Sample stories: invented, labelled on screen. Replace with real families. ──
  {
    id: "sample-tehran-north-vancouver",
    name: "The Karimi family",
    from: "Tehran, Iran",
    now: "North Vancouver, BC",
    arrived: "2009",
    photoAlt: "Illustration: a dusk sky over mountains and rooftops",
    palette: { top: "#7a5a86", bottom: "#e9a36f", ink: "#2b2340" },
    pullQuote: "When we couldn't find barberries, my mother reached for dried cranberries. Nobody complained.",
    story: [
      "Our first Ramadan in Canada, the sun set so late we broke our fast at almost nine. My mother insisted on making zereshk polo anyway, the jewelled rice she made every year in Tehran.",
      "The problem was the barberries. The little Persian shop on Lonsdale was sold out, so she stood in a Safeway aisle and picked up a bag of dried cranberries. Sour, red, a little sweet. Close enough.",
      "Now it's the version my kids ask for. My mother still says it's wrong. She still makes it every Ramadan.",
    ],
    dish: {
      name: "Zereshk polo with cranberries",
      nameOriginal: "زرشک پلو",
      fusion: "Persian saffron rice with chicken, where tart Canadian dried cranberries stand in for barberries.",
      ingredients: ["2 cups basmati rice, rinsed and soaked", "4 chicken thighs", "1 onion, sliced", "Pinch of saffron, bloomed in 3 tbsp hot water", "½ cup dried cranberries (or barberries)", "1 tbsp sugar", "3 tbsp butter", "Slivered pistachios and almonds"],
      steps: [
        "Brown the onion and chicken, cover with water, add salt and turmeric, and simmer 40 minutes.",
        "Parboil the rice for 6 minutes, drain, then steam it in a lidded pot with butter for 40 minutes on low.",
        "Warm the cranberries in butter with the sugar for 2 minutes. Don't let them burn.",
        "Stir saffron water into a cup of the rice. Serve the white rice topped with saffron rice, cranberries and nuts, chicken alongside.",
      ],
    },
    consent: false,
    sample: true,
  },
  {
    id: "sample-mogadishu-ottawa",
    name: "Hodan",
    from: "Mogadishu, Somalia",
    now: "Ottawa, Ontario",
    arrived: "1998",
    photoAlt: "Illustration: a winter evening sky over a city",
    palette: { top: "#24325e", bottom: "#c98a6a", ink: "#141a30" },
    pullQuote: "The year Ramadan landed on Thanksgiving, the turkey went into the sambuusa.",
    story: [
      "In Mogadishu, iftar meant sambuusa, always. Triangles of crisp pastry, spiced meat, a squeeze of lime, dates on the side.",
      "One autumn, Ramadan overlapped with Thanksgiving. My neighbour brought over half a halal turkey she'd roasted for us. We had no idea what to do with that much turkey, so my aunt chopped it up with onion, cumin and green chili and folded it into sambuusa.",
      "Now every October, someone in our family asks: is it turkey sambuusa year?",
    ],
    dish: {
      name: "Turkey sambuusa",
      fusion: "The Somali iftar staple, filled with leftover halal Thanksgiving turkey and a cranberry-chili dip.",
      ingredients: ["2 cups cooked halal turkey, finely chopped", "1 onion, finely diced", "1 green chili", "1 tsp cumin, ½ tsp cardamom", "Handful of cilantro", "Spring roll or samosa pastry", "Flour-and-water paste to seal", "Oil for frying"],
      steps: [
        "Soften the onion and chili, then stir in the turkey, spices and cilantro. Let it cool.",
        "Fold pastry strips into cones, fill, and seal the edges with the paste.",
        "Fry in hot oil until golden, about 3 minutes. Drain well.",
        "Serve with lime wedges, dates, and cranberry sauce spiked with chili.",
      ],
    },
    consent: false,
    sample: true,
  },
  {
    id: "sample-karachi-mississauga",
    name: "Bilal and Sana",
    from: "Karachi, Pakistan",
    now: "Mississauga, Ontario",
    arrived: "2015",
    photoAlt: "Illustration: a golden summer evening over rooftops",
    palette: { top: "#c97a4a", bottom: "#f2cf8e", ink: "#3a2418" },
    pullQuote: "Karachi pakoras, Ontario corn. Our kids think it's an ancient family recipe.",
    story: [
      "Our first Ramadan here fell in the summer. Seventeen-hour fasts, and the farm stands along the highway piled with sweet corn.",
      "Back home, pakoras were onion and potato and spinach. Here, Sana started cutting corn straight off the cob into the batter. The kernels pop when you bite them.",
      "We've had a lot of iftars with friends from all over since then. Somehow the corn pakoras are what everyone remembers.",
    ],
    dish: {
      name: "Sweet corn pakoras",
      fusion: "Karachi-style gram-flour fritters, studded with Ontario sweet corn and served with tamarind and mint chutneys.",
      ingredients: ["1 cup gram (chickpea) flour", "Kernels from 2 ears of sweet corn", "1 small onion, sliced thin", "1 green chili, chopped", "1 tsp each: cumin seeds, chili flakes, salt", "Handful of cilantro", "Water to make a thick batter", "Oil for frying"],
      steps: [
        "Whisk gram flour, spices and salt with water into a thick batter.",
        "Fold in the corn, onion, chili and cilantro.",
        "Drop spoonfuls into hot oil and fry until deep golden, turning once.",
        "Serve hot with tamarind and mint chutneys.",
      ],
    },
    consent: false,
    sample: true,
  },
];

/** Real stories need consent; samples are always shown but always labelled. Real stories come first. */
export const publishedStories = () => [...stories.filter((s) => s.consent && !s.sample), ...stories.filter((s) => s.sample)];
export const getStoryById = (id: string) => publishedStories().find((s) => s.id === id);

/** Where families send their story. Replace with a Google Form or email link. */
export const STORY_SUBMIT_URL = "mailto:?subject=My%20family%27s%20Safr%20Story";
