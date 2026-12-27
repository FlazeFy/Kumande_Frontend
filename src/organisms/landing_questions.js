import React from "react"

const questions = [
    { 
        title: 'Do I have to share my body numbers?', 
        body: "No. Meals, calories, budget, and the weekly plan work without them, and every number is optional. Without one, Kumande only checks a food against your allergies and doesn't call it safe."
    },
    { 
        title: 'Can I type my food in Indonesian?', 
        body: 'Yes. Name a meal the way you like. The main ingredient understands English and Indonesian, so "ayam" is saved as "Chicken". If yours is missing, you can add it.'
    },
    { 
        title: 'Who decides if a food is safe for me?', 
        body: "Fixed rules do, and you always see the reason. The AI has no say in it. The rules only know your latest numbers and the main ingredient, so treat the answer as a guide and ask a doctor when something worries you."
    },
    { 
        title: 'What does the AI get to see?', 
        body: "In Ask SmartDoc, nothing until you agree. Then you tick what to share, like body numbers or food. In Chat, your question goes to Google Gemini with the meals, calories, or spending it needs, and never with your health data. Your name, email, and notes are not added, so leave personal details out of your question."
    },
    { 
        title: 'Can I delete my chat with the AI?', 
        body: 'Yes. Ask SmartDoc saves the chat encrypted in your account. You can delete one message or all of it, and it is also deleted when you stop sharing. Chat only keeps it in your browser, until you close the tab. Google keeps what was sent for up to 55 days to find misuse.'
    },
    { 
        title: 'Does it work on my phone?', 
        body: 'Yes, in the browser of your phone, tablet, or computer. There is a dark mode in Settings, and you can connect your account to our Telegram bot.'
    }
]

export default function ComponentLandingQuestions() {
    return (
        <section className="landing-section landing-questions" id="questions">
            <div>
                <h2>Good to know before you start</h2>
                <img src="/icons/Confused.png" alt="" width="300" height="300" loading="lazy"/>
            </div>
            <div className="question-list">
                {
                    questions.map((dt, idx) => (
                        <details key={dt.title} open={idx === 0}>
                            <summary>{dt.title}</summary>
                            <p>{dt.body}</p>
                        </details>
                    ))
                }
            </div>
        </section>
    )
}
