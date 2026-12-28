// Games Jason made that anyone can open today. Sources and link checks are in PORTFOLIO-EVIDENCE.md, section 11.
// Files: public/games/tile-<key>.jpg for every game; <key>.mp4 and <key>-start.jpg for a game with a clip.
export type Tone = "coral" | "blue" | "mint" | "yellow";
export type Game = { key: string; name: string; href: string };
export type Clip = Game & { tone: Tone; line: string };

const art = (id: string) => `https://claude.ai/artifact/${id}`;

export const CLIPS: Clip[] = [
  { key: "boom-lift", name: "Boom Lift", href: art("55HrBMitWikjQhTNDiNNCQ"), tone: "yellow", line: "Clip on, ride a boom lift up, hang one light." },
  { key: "trip-the-main", name: "Don’t Trip the Main", href: "https://evchargeright.com/games/dont-trip-the-main", tone: "blue", line: "Switch on the house. Too much and it all goes dark." },
  { key: "big-lift", name: "Big Lift", href: art("4cG1w9Umyk9V5jp6F6ZuFF"), tone: "mint", line: "Run a tower crane. Farther out, it lifts less." },
  { key: "skyhammer", name: "SKYHAMMER", href: art("UCFZQ9w1aRUVUAqZxEG3nb"), tone: "coral", line: "Three ramps. Pick one at full gas." },
  { key: "big-bridge", name: "Big Bridge", href: art("HVRx1bW9XQ8Ggr85aXH1Mm"), tone: "blue", line: "Build a bridge, then send a dinosaur across." },
  { key: "turtle-city", name: "Turtle City", href: art("YPNMrzB21Le9wAS1UBbUVP"), tone: "mint", line: "Build a city on a turtle. Tall towers steer it." },
];

export const GAMES: Game[] = [
  ...CLIPS,
  { key: "big-pull", name: "Big Pull", href: art("MCf3LaVBcmJuNHhhCghsFw") },
  { key: "big-dig", name: "Big Dig", href: art("DJfcGExDta9bdPbtXHfPbQ") },
  { key: "big-swing", name: "Big Swing", href: art("SSLj9U3Z2byGBBrMwfrtBJ") },
  { key: "whirly", name: "Whirly", href: art("PjhDkfpv7kW6HGTQjxCwGq") },
  { key: "tubby-tug", name: "Tubby Tug", href: art("LWKivA5Zpmte4NaXhwB2KX") },
  { key: "rumble-island", name: "Rumble Island", href: art("6mHyM7QEwZWnKFnMdvJDLS") },
  { key: "loop-land", name: "Loop Land", href: art("5ZcU3TV3GqmzPAMLGGe7Kd") },
  { key: "marble-cat", name: "Marble Cat", href: art("7w4yLV9K34TxEVdChjZBnV") },
  { key: "marble-gulp", name: "Marble Gulp", href: art("NpYZg1xDHna6kPw5PFVBGa") },
  { key: "tiny-oclock", name: "Tiny O’Clock", href: art("2jFM6DQseRJyW7ueXggPui") },
  { key: "next-door", name: "Next Door Troubles", href: art("GPtB72s6Zb3CHjgENtLXEo") },
  { key: "gel-theater", name: "Phantom Gel Theater", href: art("Q6BzdoFWSjHMfpRBDdu8AP") },
  { key: "critter-cranks", name: "Critter Cranks", href: art("JDEPuKRX5g7bEaD2jCMPQD") },
  { key: "singing-cake", name: "Singing Cake", href: art("SvaXCzMS9fxmScaFTbar8M") },
  { key: "snow-day-mountain", name: "Snow Day Mountain", href: art("EfGReSyrxCEHYXyp9WK5uU") },
  { key: "topsy-house", name: "Topsy House", href: art("9BBr6PHFgmLAc8VsZbKL65") },
  { key: "fuzzy-zap", name: "Fuzzy Zap", href: art("KMn8zJWNgjqu9oV5dpV2uU") },
  { key: "snip", name: "Snip", href: art("LUCK8sJmx74iDcMyEk6huN") },
  { key: "whats-raining", name: "What’s Raining?", href: art("QMQuVMibFWYg6UCscYmqQi") },
  { key: "whoosh-mail", name: "Whoosh Mail", href: art("31jNyrXLSLRnR1iuUc7Hs1") },
  { key: "silly-farm", name: "Silly Farm", href: art("HM5eSWRcsC7p7HhPevu3Eg") },
  { key: "pet-shop", name: "Silly Pet Shop", href: art("Ca7QJ2McJYjdzoL6dn1Nfm") },
];
