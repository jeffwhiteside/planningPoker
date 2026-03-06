const funnyNames = [
  // The Office (US)
  "Dwight K. Schrute",
  "Kevin Malone",
  "Michael Scott",
  "Ryan the Temp",
  "Toby from HR",

  // Office Space
  "Bill Lumbergh",
  "Milton Waddams",

  // Anchorman / Zoolander
  "Ron Burgundy",
  "Brick Tamland",
  "Derek Zoolander",
  "Mugatu",

  // Action / Thriller
  "Hans Gruber",
  "Keyser Söze",
  "Patrick Bateman",
  "Austin Danger Powers",

  // Spaceballs / Naked Gun
  "Dark Helmet",
  "Frank Drebin",

  // Animated
  "Homer Simpson",
  "Troy McClure",
  "Lionel Hutz",
  "Barry Benson",
  "Eric Cartman",
  "Sterling Archer",

  // Seinfeld
  "George Costanza",
  "Cosmo Kramer",
  "Newman",
  "Larry David",

  // Parks and Recreation
  "Ron Swanson",
  "Leslie Knope",
  "Jean Ralphio",

  // 30 Rock
  "Jack Donaghy",
  "Tracy Jordan",

  // Better Call Saul
  "Saul Goodman",

  // British comedy
  "Mr. Bean",
  "Basil Fawlty",
  "Alan Partridge",
  "Inspector Clouseau",
  "David Brent",

  // National Lampoon
  "Cousin Eddie",

  // Special / meta
  "Jeff Bezos' Intern",
  "Anonymous Coward",
  "Definitely Not a Robot",
];

// Shuffle on load so the order varies each restart
for (let i = funnyNames.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [funnyNames[i], funnyNames[j]] = [funnyNames[j], funnyNames[i]];
}

let pool = [...funnyNames];

function getUnusedName(usedNames) {
  const idx = pool.findIndex(n => !usedNames.has(n));
  if (idx !== -1) {
    const [name] = pool.splice(idx, 1);
    if (pool.length === 0) pool = [...funnyNames];
    return name;
  }
  const base = funnyNames[Math.floor(Math.random() * funnyNames.length)];
  return `${base} II`;
}

module.exports = { getUnusedName };
