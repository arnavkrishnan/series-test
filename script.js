// Series convergence tests
const TESTS = {
    geometric: {
        name: "Geometric Series",
        criteria: "Converges when |r| < 1, otherwise diverges",
        inconclusive: "Never inconclusive",
        whenToUse: "When series is of the form ∑arⁿ",
        commonErrors: "Forgetting to check |r|, not just r"
    },
    telescoping: {
        name: "Telescoping Series",
        criteria: "A series where its general term is the difference of two terms of a sequence",
        inconclusive: "Never inconclusive",
        whenToUse: "When terms cancel out in partial sums",
        commonErrors: "Not recognizing the telescoping pattern"
    },
    divergence: {
        name: "Test for Divergence (nth term test)",
        criteria: "Diverges if lim aₙ ≠ 0, otherwise inconclusive",
        inconclusive: "When lim aₙ = 0 (series may still diverge)",
        whenToUse: "First test to try - quick check if series diverges",
        commonErrors: "Thinking lim aₙ = 0 means convergence"
    },
    pseries: {
        name: "P-series Test",
        criteria: "∑1/nᵖ converges for p > 1, otherwise diverges",
        inconclusive: "Never inconclusive",
        whenToUse: "When series is of the form ∑1/nᵖ",
        commonErrors: "Confusing p > 1 with p ≥ 1"
    },
    integral: {
        name: "Integral Test",
        criteria: "aₙ = f(n), f(x) positive, continuous, decreasing on [1,∞). ∫₁^∞ f(x)dx converges → series converges",
        inconclusive: "When conditions not met (f not positive/continuous/decreasing)",
        whenToUse: "When you can find a function f(x) = aₙ",
        commonErrors: "Not verifying f is decreasing"
    },
    directComparison: {
        name: "Direct Comparison Test",
        criteria: "0 ≤ aₙ ≤ bₙ, bₙ converges → aₙ converges. 0 ≤ bₙ ≤ aₙ, bₙ diverges → aₙ diverges",
        inconclusive: "When inequalities don't hold",
        whenToUse: "When you can compare to known convergent/divergent series",
        commonErrors: "Wrong direction of inequality"
    },
    limitComparison: {
        name: "Limit Comparison Test",
        criteria: "aₙ, bₙ > 0. L = lim(aₙ/bₙ). L ∈ (0,∞) → both converge or diverge",
        inconclusive: "When L = 0 or L = ∞",
        whenToUse: "When direct comparison fails but limit exists",
        commonErrors: "Forgetting L must be finite positive"
    },
    ratio: {
        name: "Ratio Test",
        criteria: "L = lim|aₙ₊₁/aₙ|. L < 1 converges, L > 1 diverges, L = 1 inconclusive",
        inconclusive: "When L = 1",
        whenToUse: "When series has factorials or exponentials",
        commonErrors: "Not taking absolute value"
    },
    alternating: {
        name: "Alternating Series Test",
        criteria: "∑(-1)ⁿbₙ converges if bₙ positive, decreasing, and lim bₙ = 0",
        inconclusive: "When conditions not met (may still converge conditionally)",
        whenToUse: "When series alternates signs",
        commonErrors: "Not checking if bₙ is decreasing"
    },
    absoluteConvergence: {
        name: "Absolute Convergence Test",
        criteria: "|aₙ| converges → aₙ converges absolutely. |aₙ| diverges → inconclusive",
        inconclusive: "When |aₙ| diverges (may converge conditionally)",
        whenToUse: "When checking absolute vs conditional convergence",
        commonErrors: "Thinking divergence of |aₙ| means divergence of aₙ"
    }
};

// Each question asks for one field of a test
const QUESTION_TYPES = [
    { field: "name", question: "What is the name of this test?" },
    { field: "criteria", question: "What is the testing criteria?" },
    { field: "inconclusive", question: "When is this test inconclusive?" },
    { field: "whenToUse", question: "When do you use this test?" },
    { field: "commonErrors", question: "What are common errors to avoid?" }
];

const KEYS = ["Digit1", "Digit2", "Digit3", "Digit4"];

const buttons = document.querySelectorAll(".ans-button");
let correctIndex = 0;
let busy = false;
let timerId = null;
let streak = 0;

const randomItem = (list) => list[Math.floor(Math.random() * list.length)];

const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const startTimer = () => {
    const bar = document.getElementById("timer");
    const duration = document.getElementById("config-timer").value * 1000;
    const start = Date.now();
    bar.value = 100;
    timerId = setInterval(() => {
        const left = 100 - (Date.now() - start) / duration * 100;
        bar.value = Math.max(left, 0);
        if (left <= 0) choose(null);
    }, 10);
};

const nextQuestion = () => {
    const test = randomItem(Object.values(TESTS));
    const type = randomItem(QUESTION_TYPES);
    const correct = test[type.field];

    // Name questions show the criteria; the rest show the name
    const shown = type.field === "name" ? test.criteria : test.name;
    document.getElementById("problem").innerHTML = `Test: ${shown}<br><br>${type.question}`;

    // Three different wrong answers taken from other tests
    const others = Object.values(TESTS)
        .filter((t) => t !== test)
        .map((t) => t[type.field])
        .filter((answer) => answer !== correct);
    const answers = shuffle([...new Set(others)]).slice(0, 3);

    correctIndex = Math.floor(Math.random() * 4);
    answers.splice(correctIndex, 0, correct);
    answers.forEach((answer, i) => (buttons[i].textContent = answer));

    document.getElementById("streak").textContent = "Streak: " + streak;
    startTimer();
};

// index is null when time runs out
const choose = async (index) => {
    if (busy) return;
    busy = true;
    clearInterval(timerId);

    const right = buttons[correctIndex];
    if (index === correctIndex) {
        streak++;
        right.classList.add("correct");
        await sleep(100);
    } else {
        streak = 0;
        right.classList.add("correct");
        for (let i = 0; i < 4; i++) {
            if (i !== correctIndex && (index === null || i === index)) {
                buttons[i].classList.add("wrong");
            }
        }
        await sleep(500);
    }

    for (const button of buttons) button.classList.remove("correct", "wrong");
    nextQuestion();
    busy = false;
};

const fillReview = () => {
    document.getElementById("review-content").innerHTML = Object.values(TESTS)
        .map((test) => `
            <div class="test-block">
                <p class="test-name">${test.name}</p>
                <p><strong>Criteria:</strong> ${test.criteria}</p>
                <p><strong>Inconclusive when:</strong> ${test.inconclusive}</p>
                <p><strong>When to use:</strong> ${test.whenToUse}</p>
                <p><strong>Common errors:</strong> ${test.commonErrors}</p>
            </div>`)
        .join("");
};

const overlay = document.getElementById("review-overlay");
const openReview = () => overlay.classList.add("visible");
const closeReview = () => overlay.classList.remove("visible");

document.getElementById("review-btn").addEventListener("click", openReview);
document.getElementById("review-close").addEventListener("click", closeReview);
overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeReview();
});

// Timer setting: ?time=N in the link wins, then the last value used here, then the default.
const slider = document.getElementById("config-timer");
const updateTimerText = () => {
    document.getElementById("config-timer-text").textContent = slider.value + (Number(slider.value) === 1 ? " sec" : " secs");
};
const startTime = new URLSearchParams(location.search).get("time") ?? localStorage.getItem("series-test-time");
if (Number(startTime) > 0) slider.value = startTime;
slider.addEventListener("input", () => {
    localStorage.setItem("series-test-time", slider.value);
    updateTimerText();
});
updateTimerText();

buttons.forEach((button, i) => button.addEventListener("pointerdown", () => choose(i)));

document.addEventListener("keydown", (event) => {
    const index = KEYS.indexOf(event.code);
    if (index !== -1) choose(index);
});

fillReview();
nextQuestion();
