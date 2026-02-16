export function renderQuiz() {
    return `
    <div class="auth-container">
      <div class="auth-header-nav">
        <button class="back-btn" id="btn-back-quiz">←</button>
        <div class="quiz-progress">
          <div class="quiz-progress-bar" id="quiz-progress-bar" style="width: 33%;"></div>
        </div>
        <div style="width: 24px;"></div> <!-- Spacer -->
      </div>
      
      <div class="auth-content" id="quiz-content">
        <!-- Questions injected here -->
      </div>
    </div>
  `;
}

const questions = [
    {
        question: "What's your primary goal?",
        options: [
            { icon: "💰", text: "Grow my bankroll" },
            { icon: "📊", text: "Track my bets accurately" },
            { icon: "🧠", text: "Improve my strategy" },
        ]
    },
    {
        question: "What do you bet on most?",
        options: [
            { icon: "🏀", text: "NBA & Basketball" },
            { icon: "🏈", text: "NFL & Football" },
            { icon: "⚾️", text: "MLB & Baseball" },
            { icon: "⚽️", text: "Soccer & Others" },
            { icon: "🎰", text: "Casino" },
        ]
    },
    {
        question: "What's your experience level?",
        options: [
            { icon: "👶", text: "Rookie" },
            { icon: "🧢", text: "Casual" },
            { icon: "🎩", text: "Shark" },
        ]
    }
];

let currentQuestionIndex = 0;
let answers = {};

export function initQuiz() {
    currentQuestionIndex = 0;
    answers = {};

    document.getElementById('btn-back-quiz')?.addEventListener('click', () => {
        if (currentQuestionIndex > 0) {
            currentQuestionIndex--;
            renderQuestion();
        } else {
            window.navigateTo('welcome');
        }
    });

    renderQuestion();
}

function renderQuestion() {
    const q = questions[currentQuestionIndex];
    const content = document.getElementById('quiz-content');
    const progressBar = document.getElementById('quiz-progress-bar');

    // Update progress
    const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
    if (progressBar) progressBar.style.width = `${progress}%`;

    if (!content) return;

    let optionsHtml = '';
    q.options.forEach((opt, idx) => {
        optionsHtml += `
      <button class="quiz-option" data-idx="${idx}">
        <span class="quiz-option-icon">${opt.icon}</span>
        <span class="quiz-option-text">${opt.text}</span>
      </button>
    `;
    });

    content.innerHTML = `
    <h2 class="auth-title" style="font-size: 32px; margin-bottom: var(--space-xl);">${q.question}</h2>
    <div class="quiz-options-list">
      ${optionsHtml}
    </div>
  `;

    // Attach listeners
    content.querySelectorAll('.quiz-option').forEach(btn => {
        btn.addEventListener('click', () => {
            // Save answer (mock)
            answers[currentQuestionIndex] = btn.innerText;

            // Next
            if (currentQuestionIndex < questions.length - 1) {
                currentQuestionIndex++;

                // Add a small delay/animation feel
                content.style.opacity = '0';
                content.style.transform = 'translateY(10px)';
                setTimeout(() => {
                    renderQuestion();
                    content.style.opacity = '1';
                    content.style.transform = 'translateY(0)';
                }, 300);

            } else {
                // Finish
                // Redirect to Paywall first (before Signup)
                window.navigateTo('paywall');
            }
        });
    });

    // Animation entry
    content.style.opacity = '0';
    content.style.transform = 'translateY(10px)';
    requestAnimationFrame(() => {
        content.style.transition = 'all 0.3s ease';
        content.style.opacity = '1';
        content.style.transform = 'translateY(0)';
    });
}
