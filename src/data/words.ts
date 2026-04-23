export const NEGATIVE_WORDS = [
  // Violence & armed conflict
  "war", "warfare", "battle", "combat", "conflict", "attack", "bomb",
  "explosion", "shooting", "stabbing", "gunshot", "terror", "terrorist",
  "terrorism", "hostage", "kidnap", "kidnapping", "siege", "ambush",
  "militia", "insurgent", "genocide", "massacre", "airstrike", "shelling",

  // Military & weapons
  "military", "weapon", "weapons", "armed", "ammunition", "ammo",
  "missile", "missiles", "drone", "drones", "artillery", "troops",
  "soldier", "soldiers", "nuclear", "munitions", "warhead", "armament",
  "defence", "defense", "nato", "alliance", "arms",

  // Death & injury
  "death", "dead", "died", "die", "dying", "kill", "killed", "killing",
  "murder", "murdered", "casualty", "casualties", "fatality", "fatalities",
  "victim", "victims", "injury", "injured", "wound", "wounded",
  "tragedy", "tragic", "funeral",

  // Crime
  "crime", "criminal", "arrest", "arrested", "charged", "convicted",
  "guilty", "jail", "prison", "sentenced", "fraud", "scandal", "bribery",
  "corruption", "trafficking", "smuggling", "theft", "robbery", "assault",
  "rape", "abuse", "extortion",

  // Disasters & emergencies
  "disaster", "crisis", "emergency", "catastrophe", "earthquake", "flood",
  "hurricane", "tornado", "wildfire", "drought", "famine", "collapse",
  "accident", "crash", "wreck", "explosion", "toxic",

  // Health negatives
  "suicide", "overdose", "disease", "illness", "epidemic", "pandemic",
  "outbreak", "infected", "infection", "cancer", "suffers", "suffering",

  // Social unrest & economic
  "protest", "riot", "unrest", "sanction", "lawsuit", "sued",
  "bankrupt", "layoff", "recession", "poverty", "homeless",

  // General negative tone
  "missing", "feared", "threat", "danger", "warning", "violence",
  "violent", "fear", "horror", "shocking", "devastating", "outrage",
  "disturbing", "controversial", "crackdown", "controversy",

  // Political conflict & governance failures
  "coup", "dictator", "dictatorship", "authoritarian", "oppression", "oppressive",
  "suppress", "suppression", "detain", "detained", "expel", "expelled",
  "deport", "deportation", "extremism", "extremist",
  "resign", "resignation", "impeach", "impeachment",
  "boycott", "embargo", "shutdown", "austerity",
  "destabilize", "destabilisation", "destabilization",

  // Electoral & voting — political wins are not good news
  "election", "elections", "electoral", "ballot", "ballots",
  "vote", "votes", "voter", "voters", "voted", "voting",
  "referendum", "by-election", "runoff", "candidacy",
];

// Checked against the first ~200 chars of the description only.
// Kept intentionally narrow so genuine recovery/achievement stories aren't blocked.
export const DESCRIPTION_SIGNAL_WORDS = [
  "election", "elections", "electoral", "general election", "snap election",
  "ballot", "vote", "votes", "voter", "voters", "voting", "voted",
  "referendum", "by-election", "runoff",
  "coup", "extremism", "extremist", "terrorism",
];

// Used for the in-memory positive-context check.
// An article must contain at least one of these to pass the filter.
export const POSITIVE_WORDS = [
  // Achievements & recognition
  "achievement", "award", "prize", "honor", "record", "milestone",
  "success", "successful", "champion", "championship", "victory",
  "win", "winning", "winner", "breakthrough", "historic",

  // Community & society
  "community", "volunteer", "charity", "donate", "donation", "fundraise",
  "fundraising", "support", "rescue", "inspire", "inspiration",
  "hope", "together", "unite", "solidarity", "empower",

  // Science & innovation
  "discovery", "innovation", "innovate", "research", "science",
  "technology", "solution", "invention", "advance", "progress",

  // Culture & arts
  "festival", "culture", "art", "music", "concert", "exhibition",
  "celebrate", "celebration", "performance", "creative", "creativity",

  // Education
  "education", "graduate", "graduation", "scholarship", "learning",

  // Environment
  "sustainable", "sustainability", "green", "clean", "renewable",
  "conservation",

  // Health & wellness
  "health", "wellness", "cure", "treatment", "recovery", "healing",

  // Economic / development
  "growth", "opportunity", "launch", "open", "build", "expand",
  "invest", "partnership",

  // General positive
  "amazing", "wonderful", "beautiful", "positive", "happy", "joy",
  "proud", "best", "better", "improve", "improved", "improvement",
  "transform", "inspire", "hope",
];
