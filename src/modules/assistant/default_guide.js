// The built-in guide of the mascot. After a change, run `npm run guide` to write static/assistant_guide.json again.
// Only describe what really works on the page, and name every button exactly as the page does. **text** is shown in bold
const web = (path, match_type, role, intro, tips) => ({ platform: 'web', path, match_type, role, intro, tips })

const defaultGuide = [
    web('/', 'exact', 'default', "Welcome to Kumande! It's a diary for your meals, calories, food budget, and weekly plan. I'm Kuma, and I can explain every page to you.", [
        "New here? Press **Create account** to start your own diary. Press **Sign in** if you already have one.",
        "Press **See the features** to read what you can do here.",
        "Scroll to **Know before the first bite**. Change what the sample person has, then tap a food to see if they can have it, and why.",
        "Tap a phase under **Eat along with your haid** to see what helps in it.",
        "Tap a question under **Good to know before you start** to read the answer.",
        "Press **Telegram bot** at the bottom to open our bot."
    ]),
    web('/', 'exact', 'user', "Welcome back! You're already signed in, so your diary is one tap away.", [
        "Press **Open dashboard** to see your day.",
        "Press **See the features** to read what you can do here.",
        "Scroll to **Know before the first bite**. Change what the sample person has, then tap a food to see if they can have it, and why.",
        "Tap a phase under **Eat along with your haid** to see what helps in it.",
        "Tap a question under **Good to know before you start** to read the answer.",
        "Press **Telegram bot** at the bottom to open our bot."
    ]),
    web('/login', 'exact', 'default', "This is the door to your food diary. You can use your email or your username.", [
        "Fill in **Email or Username** and **Password**, then press **Sign In** or the Enter key.",
        "Something wrong? Read the message that shows up. It tells you what to fix.",
        "No account yet? Press **Create an account** below the form.",
        "Press the **Kumande** logo to go back to the first page."
    ]),
    web('/register', 'exact', 'default', "Nice to meet you! Fill in this form, and your food diary is ready.", [
        "Pick a **Username** with letters, numbers, dots, - and _. You can use it to sign in, just like your email.",
        "Use at least 8 characters for the **Password**. Press the eye to see what you typed.",
        "Your **Gender** is used for the limits of your body numbers. You can change it later in your profile.",
        "Press **Create account**. A red text below a field tells you what to fix.",
        "Already have an account? Press **Sign in** below the form."
    ]),
    web('/dashboard', 'exact', 'default', "Here's your day at a glance: what you ate, what needs your attention, and what comes next.", [
        "Press **Add consume** when you eat or drink something. It shows up in **Today's meals**, with a warning when it doesn't fit your body info.",
        "Look at **Today Calories** to see how close you are to your target. **Days in a row** counts how long you kept your diary.",
        "Read **What matters now** first. It is the most important thing SmartDoc found in your data.",
        "Switch the week chart between **Calories** and **Spending**, and tap a day to compare it with the week before. The arrows show older weeks.",
        "**What you eat most** counts the ingredients in your meals of the last 30 days.",
        "Plan ahead with **Meal schedule**, **Today's workout**, and **Reminders**. Press the budget card to see your monthly budgets."
    ]),
    web('/chat', 'exact', 'default', "Ask me... well, ask the AI anything about your meals and spending. It looks in your data and answers in your own language.", [
        "Press a question to try it, or type your own and press Enter. **Shift + Enter** starts a new line.",
        "Press the name of a meal or list in an answer to open it. Go back, and your chat is still here.",
        "A chart is also a table. Press **Show table** to read the exact numbers.",
        "Open **How I got this** to see where the numbers come from.",
        "Press **New Chat** to start again. Your chat is also gone when you sign out or close this tab.",
        "It can't change your data, and it doesn't know your health data. For that, use **Ask SmartDoc**."
    ]),
    web('/history', 'exact', 'default', "Everything you ate and drank is here, sorted by day.", [
        "Press a meal to see all of its details.",
        "Use **Order By Date** to put the newest or the oldest first.",
        "Use **Filter By Favorite** and **Filter By Type** to see fewer meals.",
        "Drag the ends of **Calorie** to only see meals in that range.",
        "Raise **Limit Per Page** to see up to 100 meals at once.",
        "Press **Add Consume** to write down a new one."
    ]),
    web('/add_consume', 'exact', 'default', "Had something to eat or drink? Tell me about it here, and I'll keep it in your history.", [
        "Type the **Name** first. If you had it before, pick it from the list and I fill in the rest. Press **Start over** if it's the wrong one.",
        "Type the **Main ingredient** in English or Indonesian and pick it from the list, or tap one that I guessed from the name.",
        "Read the box below it. It says if the ingredient is **Safe to consume**, a **Warning**, or **Prohibited** for you, and why. It uses your body info and allergies.",
        "Add a photo if you like. It can be a JPG or PNG under 7 MB.",
        "Check **Consume at**. The time decides if it counts as breakfast, lunch, or dinner.",
        "Choose **Free** or **Gift** as the **Method** when you didn't pay. You don't need a price then."
    ]),
    web('/consume', 'prefix', 'default', "This page is all about one meal: where it came from, what it cost, and when it's planned.", [
        "Press **Edit** to change the name, calorie, tags, and more. Press **Save Changes** when you're done.",
        "Read **For your body** to see if the main ingredient is safe for you, and why.",
        "Press the pencil in **Payment** to change or delete a payment, and **Add Photo** to keep a picture.",
        "Press **Preview Doc** to get this meal as a document.",
        "Press **See On Maps** to find the place. You only see it when the meal has a location.",
        "Scroll down to **Similar Consume**, and pick what should be the same: the ingredient, the place, or the month."
    ]),
    web('/document/consume', 'prefix', 'default', "Here's your meal as a document, ready to keep or print.", [
        "Use the buttons on top of the preview to download or print it.",
        "Press **Back** to return to the meal."
    ]),
    web('/document/payment', 'prefix', 'default', "Here are all food payments of one month in a document.", [
        "Use the buttons on top of the preview to download or print it.",
        "Press **Back** to return to your budgets."
    ]),
    web('/document/health', 'exact', 'default', "This is your health report for a doctor: numbers, symptoms, haid, allergies, and food.", [
        "Choose under **What to show** which parts you want on paper.",
        "Fill in **Your medicines and questions**, so you don't forget them at the doctor. It is not saved.",
        "Press **Print or save as PDF**. In the next window you can pick a printer or a PDF file.",
        "Press **Back** to return to SmartDoc."
    ]),
    web('/list', 'exact', 'default', "Lists keep meals that belong together, so you can compare their calories and price.", [
        "Press **Add List**, type a name, then press **Save List**. After that you can put meals in it.",
        "The ring on a card shows how the calories are shared between its meals. Below it are the average calorie and price.",
        "Press a card to open the list on its own page. There you can change it and see its numbers."
    ]),
    web('/list', 'prefix', 'default', "This page is all about one list: its meals, their calories, and their price.", [
        "Press **Add Consume**, pick a meal, then press **Add**. The bin next to a meal takes it out of the list.",
        "Change **List Name** or **Description**, then press **Save Changes**.",
        "Look at **Statistic Calorie** and **Statistic Price** to see which meal weighs the most.",
        "Check **Comparison to All Consume** to see if the list is lighter or cheaper than your usual meals.",
        "Press **Delete List** to remove it. You get asked first, and the meals stay in your history.",
        "Press **Back to Lists** to return."
    ]),
    web('/budget', 'exact', 'default', "Set a food budget for each month, and see how much is left.", [
        "Press **Add Budget**, pick the **Year** and **Month**, type the amount, then press **Save Budget**.",
        "The ring shows how much of the limit is used, and the text next to it what's left. **Overload!** means you spent more than planned.",
        "Press a month to see what's left, what you spent, and every payment in it.",
        "Press **Preview Doc** in that window to get the payments as a document.",
        "Press **Delete Budget** there to remove the limit of that month."
    ]),
    web('/schedule', 'exact', 'default', "Plan breakfast, lunch, and dinner for the next 7 days. The calendar shows what you really had.", [
        "Tap a **+** in **Weekly Schedule** to plan that meal, or tap a planned meal to change it.",
        "Set the **Time**, pick something from **Available Consume**, then press **Create Schedule**.",
        "Check **Total Calorie** and **Total Price** before you save.",
        "Tap a meal under **Assigned Consume** to take it off the plan.",
        "Switch the calendar between **Calories**, **Spending**, and **Meals**. A darker day has more of it. Use the arrows to see older months."
    ]),
    web('/stats', 'exact', 'default', "Charts that show your eating habits. Pick a topic, and I draw it.", [
        "Open **Select Context** to choose a topic.",
        "Choose **Consume** to see your usual types, places, and main ingredients.",
        "Choose **Spending** or **Budget** to see this year, month by month.",
        "Choose **Health** to see your calories for each day of this month."
    ]),
    web('/tag', 'exact', 'default', "Tags are small labels for your meals, like \"spicy\" or \"office\". Here you can see how often you use them.", [
        "Press **Add New Tag**, type a **Tag Name**, then press **Add New Tag** again to save it.",
        "Press the chart button on a tag to see what it cost you and how many calories it holds."
    ]),
    web('/maps', 'exact', 'default', "This map shows cafes and restaurants pinned with PinMarker. Good for finding your next meal!", [
        "Drag the map to look around.",
        "Zoom in when the names are too close to each other."
    ]),
    web('/setting', 'exact', 'default', "Make Kumande look the way you like.", [
        "Turn on **Dark mode** for light text on a dark background. It changes right away.",
        "Your choice is only for this device, and it stays after you sign out."
    ]),
    web('/reference', 'exact', 'default', "Here you can see where the health information in Kumande comes from.", [
        "Press a topic, like **Body numbers** or **Symptoms**, to see all its sources.",
        "Search for a word, like \"potassium\", or for who wrote it, like \"WHO\".",
        "Press a source to read it. It opens in a new tab.",
        "**Used for** says which part of Kumande the source is behind.",
        "The sources are general. For your own health, ask a doctor."
    ]),
    web('/profile', 'exact', 'default', "This is you! Your account, and a short summary of your food and health data.", [
        "Change your data under **My Data**, then press **Save Changes**.",
        "Press **Multi Login** to get a QR code. Send it to @KumandeBot on Telegram to connect your account. Don't share it with anybody else.",
        "Look at **Consume Total**, **Spending Info**, and **Body Info** for a short summary. The link on each card opens the full page."
    ]),
    web('/workout/overview', 'exact', 'default', "This is your week of moving at a glance, with an idea for today.", [
        "Read **Idea for today**. It shows your plan of today, or a tip that fits the phase of your haid.",
        "Press **Log a workout** when you did something. Every bit counts.",
        "Tap a day in the chart to compare the calories you burned with the ones you ate. Use the arrows to see older weeks.",
        "**Goal of this week** counts your active minutes and your days with weights.",
        "The calories you burn need your weight. Add it in **MedStory**, under **My Body**. They are an estimate."
    ]),
    web('/workout/log', 'exact', 'default', "Everything you did is here, with the weights, reps, and minutes.", [
        "Press **Log a workout**, then type an exercise, like \"treadmill\" or \"pull down\". The numbers it needs show up below it.",
        "Do you write in the notes of your phone? Press **Paste notes**. Each line is one exercise, like \"Pull down: 60 kg, 36\". Check what I read, then press **Use**.",
        "**Total reps** are the ones of all your sets together. In your notes, 3x12 becomes 36.",
        "Fill in **Total minutes** to count the calories of your weights too.",
        "Tap a workout to change or delete it."
    ]),
    web('/workout/plan', 'exact', 'default', "Plan what you want to do on each day. The same plan comes back every week.", [
        "Press **Plan a workout**, or the plus next to a day. Pick the day and add your exercises.",
        "Done? Press **Mark as done**. The form opens with the plan in it, so you can change what went differently, then press **Save**.",
        "Did it on another day? It still counts for this week.",
        "Tap a plan to change or delete it. The workouts you already did stay in your log."
    ]),
    web('/medstory/mybody', 'exact', 'default', "Your latest body data, and how your meals relate to it. It's only a guide, so bring your results to a doctor.", [
        "Read the label on each card to see if a number is low, normal, or high. With a haid saved, it also shows your phase on that day.",
        "Press **Add New Test** to add your results, like blood pressure, glucose, or LDL. Fill in only what you have, and pick the day of the test.",
        "Press **See History** to see your older results. Press **Add New Data** there to add your weight, height, and daily calorie target.",
        "Type a food under **Ingredients and Your Body** to see if it's safe for you, and why. Below it are the ingredients of your last meals.",
        "Scroll to **What You Ate** to see which meals to watch.",
        "Ask what a number means in **Ask SmartDoc**. An AI answers there, so you choose first what you share."
    ]),
    web('/medstory/allergic', 'exact', 'default', "Tell me what you can't eat, and I check the name of every meal for it.", [
        "Press the big card on top, type the **Allergic Name**, then press **Save Changes**.",
        "Look for the warning sign. It marks an allergic we found in your meals, with the meal names below it.",
        "Press an allergic to change it, or press **Delete Allergic** to remove it.",
        "Ask about your findings in **Ask SmartDoc**. An AI answers there, so you choose first what you share."
    ]),
    web('/medstory/reminder', 'exact', 'default', "Reminders help you remember the healthy things, like a yearly check.", [
        "Tap a reminder to turn it on or off.",
        "Press **Make your Reminder** to create your own.",
        "Pick how often under **Type**, choose the date, then press **Add Context**. You can add up to 10.",
        "Use **Attachment** to add a location, a link, or an image.",
        "Press **Save** to finish.",
        "Ask about your findings in **Ask SmartDoc**. An AI answers there, so you choose first what you share."
    ]),
    web('/medstory/haid', 'exact', 'default', "Keep track of your haid, see which phase you're in, and get tips for it. The dates are estimates, so don't use them as birth control.", [
        "The ring shows the day and phase you're in. Press **Add haid** and fill in the **First day**. Leave the **Last day** empty if it's still going, and press **Haid ended** on the day it stops.",
        "Pick a phase to read what to eat and do in it. I leave out the food that doesn't fit your body info or allergies.",
        "Read **Your body in this phase** to see what to watch now, like low hemoglobin during your haid.",
        "Tap a past day in the calendar to add a haid, or tap a haid to change it. A dot is a day with a body test.",
        "Your phases are set by themselves. Choose **Set myself** in the form to change the days.",
        "Ask about your phase in **Ask SmartDoc**. An AI answers there, so you choose first what you share."
    ]),
    web('/medstory/symptom', 'exact', 'default', "This is your symptom diary. Write down how you feel, and I look for what may be behind it.", [
        "Press **Log a symptom** and search what you felt, in English or Indonesian, like \"pusing\". Then pick how bad it is and the time it started.",
        "Tap a symptom in **Symptom diary** to change or delete it.",
        "Read **What it shows** to see if a food, a body number, or your haid may be linked. Food needs at least 3 times of the same symptom.",
        "When a food may be behind an allergy, press the button below it to add it to your allergies.",
        "Take your symptoms to your doctor with **Doctor report** in **SmartDoc**. Chest pain, trouble breathing, or a swollen face? Get emergency help right away.",
        "Ask about a pattern in **Ask SmartDoc**. An AI answers there, so you choose first what you share."
    ]),
    web('/medstory/smartdoc', 'exact', 'default', "SmartDoc puts your meals, body info, allergies, and haid together. It's only a guide, so see a doctor when something worries you.", [
        "Start with **What matters now**. It has the 3 most important things. Press **Doctor report** to take everything to your doctor.",
        "Look at **Next 7 days** to see if your planned meals fit you, and what to swap.",
        "Press **Log a symptom** when you feel something, with the time it started. Your diary and its patterns are in **Symptoms**.",
        "Read **Food behind your numbers** to see what you ate before a test that was not normal.",
        "Check **When to test again**. Press **Remind me** to get a message on that day, without your numbers in it.",
        "Ask what a finding means in **Ask SmartDoc**. An AI answers there, so you choose first what you share. Your chat is saved by day, and you can delete it."
    ])
]

export default defaultGuide
