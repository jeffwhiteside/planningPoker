export const wikiSlugs = {
  // The Office (US) — character pages
  "Dwight K. Schrute":    "Dwight_Schrute",
  "Kevin Malone":          "Kevin_Malone",
  "Michael Scott":         "Michael_Scott_(The_Office)",
  "Ryan the Temp":         "Ryan_Howard_(The_Office)",
  "Toby from HR":          "Paul_Lieberstein",           // no character page exists

  // Office Space — character pages
  "Bill Lumbergh":         "Bill_Lumbergh",
  "Milton Waddams":        "Office_Space",               // no character page; film poster

  // Anchorman
  "Ron Burgundy":          "Anchorman:_The_Legend_of_Ron_Burgundy", // no standalone character page
  "Brick Tamland":         "Anchorman:_The_Legend_of_Ron_Burgundy", // no standalone character page

  // Zoolander
  "Derek Zoolander":       "Zoolander",                 // no standalone character page; film poster
  "Mugatu":                "Zoolander",                 // no standalone character page; film poster

  // Action / Thriller — character pages
  "Hans Gruber":           "Hans_Gruber",
  "Keyser Söze":           "Keyser_S%C3%B6ze",
  "Patrick Bateman":       "Patrick_Bateman",
  "Austin Danger Powers":  "Austin_Powers_(character)",

  // Spaceballs / Naked Gun — character pages
  "Dark Helmet":           "Spaceballs",                // no standalone character page; film poster
  "Frank Drebin":          "Frank_Drebin",

  // Animated — character pages
  "Homer Simpson":         "Homer_Simpson",
  "Troy McClure":          "Troy_McClure",
  "Lionel Hutz":           "Lionel_Hutz",
  "Barry Benson":          "Bee_Movie",
  "Eric Cartman":          "Eric_Cartman",
  "Sterling Archer":       "Archer_(2009_TV_series)",

  // Seinfeld — character pages
  "George Costanza":       "George_Costanza",
  "Cosmo Kramer":          "Cosmo_Kramer",
  "Newman":                "Newman_(Seinfeld)",
  "Larry David":           "Larry_David",

  // Parks and Recreation — character pages
  "Ron Swanson":           "Ron_Swanson",
  "Leslie Knope":          "Leslie_Knope",
  "Jean Ralphio":          "Jean-Ralphio_Saperstein",

  // 30 Rock — character pages
  "Jack Donaghy":          "Jack_Donaghy",
  "Tracy Jordan":          "Tracy_Jordan",

  // Better Call Saul — character page
  "Saul Goodman":          "Saul_Goodman",

  // British comedy — character pages
  "Mr. Bean":              "Mr._Bean_(character)",
  "Basil Fawlty":          "Basil_Fawlty",
  "Alan Partridge":        "Alan_Partridge",
  "Inspector Clouseau":    "Inspector_Clouseau",
  "David Brent":           "David_Brent",

  // National Lampoon — film page (no standalone character page)
  "Cousin Eddie":          "National_Lampoon%27s_Vacation",

  // Meta
  "Jeff Bezos' Intern":    "Jeff_Bezos",
  "Anonymous Coward":      "Guy_Fawkes_mask",
};

const imageCache = new Map();

export async function getImageUrl(name) {
  if (imageCache.has(name)) return imageCache.get(name);

  const slug = wikiSlugs[name];
  if (slug) {
    try {
      const res = await fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${slug}`
      );
      const data = await res.json();
      if (data.thumbnail?.source) {
        // Bump Wikimedia thumbnail URLs from default size to 600px
        const hires = data.thumbnail.source.replace(/\/\d+px-/, '/600px-');
        imageCache.set(name, hires);
        return hires;
      }
    } catch {
      // fall through
    }
  }

  const style = name === "Definitely Not a Robot" ? "bottts" : "fun-emoji";
  const url = `https://api.dicebear.com/9.x/${style}/svg?seed=${encodeURIComponent(name)}`;
  imageCache.set(name, url);
  return url;
}
