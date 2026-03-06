const funnyNames = [
  "Scrum Gandalf",
  "Story Point Yoda",
  "Velocity Raptor",
  "Bug Whisperer",
  "Sprint Specter",
  "Backlog Barbarian",
  "Agile Avenger",
  "Kanban Kraken",
  "Epic Estimator",
  "Grooming Goblin",
  "Fibonacci Phoenix",
  "Daily Standup Dracula",
  "Retro Werewolf",
  "Burndown Banshee",
  "Pivot Poltergeist",
  "Tech Debt Troll",
  "MVP Minotaur",
  "Spike Sphinx",
  "Definition of Done Demon",
  "User Story Unicorn",
  "Acceptance Criteria Alien",
  "Blocker Bandit",
  "Release Train Robot",
  "WIP Limit Wizard",
  "Deployment Dragon",
  "Retrospective Raccoon",
  "Standup Sasquatch",
  "Ticket Titan",
  "Refactor Fairy",
  "Legacy Code Lich"
];

function getRandomFunnyName() {
  return funnyNames[Math.floor(Math.random() * funnyNames.length)];
}

module.exports = { getRandomFunnyName };
