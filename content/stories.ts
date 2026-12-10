// Safr Stories: real Muslim families in Canada, in their own words.
//
// RULES
// - Only real people, with their consent. Set `consent: true` only once the person
//   has agreed to their words, name and photo appearing in Safr. Stories without
//   consent are never shown.
// - Their words, lightly edited. Don't invent quotes.
// - First name (or what they choose) and cities only. No surnames unless they ask.
// - Photos go in artifacts/safr/public/stories/ (e.g. /stories/amina.jpg).

export type SafrStory = {
  id: string; // url slug, e.g. "amina-mississauga"
  name: string; // "Amina" or "The Rahman family"
  from: string; // "Lahore, Pakistan"
  now: string; // "Mississauga, Ontario"
  arrived?: string; // "2004"
  photo: string; // "/stories/amina.jpg"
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
};

export const stories: SafrStory[] = [
  // Add real stories here. Example shape (remove the comment markers once it's real):
  // {
  //   id: "firstname-city",
  //   name: "",
  //   from: "",
  //   now: "",
  //   arrived: "",
  //   photo: "/stories/firstname.jpg",
  //   photoAlt: "",
  //   pullQuote: "",
  //   story: [""],
  //   dish: { name: "", fusion: "" },
  //   consent: false,
  // },
];

export const publishedStories = () => stories.filter((s) => s.consent);
export const getStoryById = (id: string) => publishedStories().find((s) => s.id === id);

/** Where families send their story. Replace with a Google Form or email link. */
export const STORY_SUBMIT_URL = "mailto:?subject=My%20family%27s%20Safr%20Story";
