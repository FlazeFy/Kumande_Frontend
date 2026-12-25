// General wellness advice, not a treatment. Keep the wording careful when changing it
const haidPhaseTokens = {
  haid: {
    name: "Haid",
    summary: "The lining of the womb is shed. Energy can be low and cramps are common, mostly in the first days.",
    eat: ["Iron: beef, spinach, tempeh, red beans", "Vitamin C next to it, so the iron is absorbed better", "Warm soup and plenty of water"],
    limit: ["Tea or coffee right after an iron rich meal", "Very salty food, if you feel bloated"],
    move: ["Walking, stretching, or light yoga", "Rest when you need it"],
    care: ["A warm compress can ease cramps", "Change your pad every 4 to 6 hours"]
  },
  follicular: {
    name: "Follicular",
    summary: "A new egg gets ready and estrogen rises. Many people feel their energy come back.",
    eat: ["Protein: egg, fish, chicken, tofu", "Whole grains and colorful vegetables", "Iron rich food, to refill what you lost"],
    limit: ["Skipping meals while you are more active", "Too many sugary drinks"],
    move: ["A good time for cardio or strength training", "Add intensity step by step"],
    care: ["Start new habits or bigger plans", "Keep a regular sleep time"]
  },
  ovulation: {
    name: "Ovulation",
    summary: "The egg is released. The chance of pregnancy is highest on these days and the few days before.",
    eat: ["Fiber: vegetables, fruit, oats", "Omega 3: sardines, tuna, salmon, nuts", "Water, more when you exercise"],
    limit: ["Alcohol", "Heavy deep fried meals"],
    move: ["Go for your harder workout if you feel good", "Warm up well before it"],
    care: ["Clear, stretchy discharge is normal now", "Mild pain on one side can happen"]
  },
  luteal: {
    name: "Luteal",
    summary: "Progesterone rises, then drops before the next haid. Cravings, bloating, and mood changes can show up.",
    eat: ["Magnesium: banana, nuts, dark chocolate", "Slow carbs: brown rice, sweet potato, oats", "Calcium: milk, yogurt, tofu"],
    limit: ["Salty snacks, they can add to the bloating", "Caffeine late in the day"],
    move: ["Moderate exercise like swimming or cycling", "Slow down in the last days"],
    care: ["Sleep a bit earlier", "Get your pads ready for the next haid"]
  }
}

export default haidPhaseTokens
