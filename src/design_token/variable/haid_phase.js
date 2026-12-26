// General wellness advice, not a treatment. Keep the wording careful when changing it.
// Never name an ingredient here. Those come from haid_food_rule.json, where the ones that don't fit the user are left out
const haidPhaseTokens = {
  haid: {
    name: "Haid",
    summary: "The lining of the womb is shed. Energy can be low and cramps are common, mostly in the first days.",
    eat: ["Something warm, and plenty of water"],
    limit: ["Skipping meals when you feel weak"],
    move: ["Walking, stretching, or light yoga", "Rest when you need it"],
    care: ["A warm compress can ease cramps", "Change your pad every 4 to 6 hours"]
  },
  follicular: {
    name: "Follicular",
    summary: "A new egg gets ready and estrogen rises. Many people feel their energy come back.",
    eat: ["Regular meals, with more on active days"],
    limit: ["Skipping meals while you are more active"],
    move: ["A good time for cardio or strength training", "Add intensity step by step"],
    care: ["Start new habits or bigger plans", "Keep a regular sleep time"]
  },
  ovulation: {
    name: "Ovulation",
    summary: "The egg is released. The chance of pregnancy is highest on these days and the few days before.",
    eat: ["Water, more when you exercise"],
    limit: ["Heavy deep fried meals"],
    move: ["Go for your harder workout if you feel good", "Warm up well before it"],
    care: ["Clear, stretchy discharge is normal now", "Mild pain on one side can happen"]
  },
  luteal: {
    name: "Luteal",
    summary: "Progesterone rises, then drops before the next haid. Cravings, bloating, and mood changes can show up.",
    eat: ["Smaller meals more often, if you get cravings"],
    limit: ["Big meals right before bed"],
    move: ["Moderate exercise like swimming or cycling", "Slow down in the last days"],
    care: ["Sleep a bit earlier", "Get your pads ready for the next haid"]
  }
}

export default haidPhaseTokens
