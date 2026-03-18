// --- State ---
let questions = [];
let currentIndex = 0;
let score = 0;
let answered = false;

// --- Elements ---
const inputScreen = document.getElementById('input-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultsScreen = document.getElementById('results-screen');

const topicInput = document.getElementById('topic-input');
const difficultySelect = document.getElementById('difficulty-select');
const generateBtn = document.getElementById('generate-btn');
const inputError = document.getElementById('input-error');
const loading = document.getElementById('loading');

const progressLabel = document.getElementById('progress-label');
const progressFill = document.getElementById('progress-fill');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const nextBtn = document.getElementById('next-btn');

const scoreEmoji = document.getElementById('score-emoji');
const scoreText = document.getElementById('score-text');
const scoreMessage = document.getElementById('score-message');
const retryBtn = document.getElementById('retry-btn');
const newQuizBtn = document.getElementById('new-quiz-btn');

// --- Input Screen Logic ---

topicInput.addEventListener('input', () => {
  generateBtn.disabled = topicInput.value.trim() === '';
});

generateBtn.addEventListener('click', async () => {
  const topic = topicInput.value.trim();
  const difficulty = difficultySelect.value;

  inputError.classList.add('hidden');
  generateBtn.classList.add('hidden');
  loading.classList.remove('hidden');

  try {
    const res = await fetch('/api/generate-quiz', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, difficulty }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.error || 'Something went wrong.');
    }

    questions = data.questions;
    currentIndex = 0;
    score = 0;

    showScreen(quizScreen);
    renderQuestion();
  } catch (err) {
    inputError.textContent = err.message;
    inputError.classList.remove('hidden');
    generateBtn.classList.remove('hidden');
  } finally {
    loading.classList.add('hidden');
  }
});

// --- Quiz Screen Logic ---

function renderQuestion() {
  answered = false;
  nextBtn.classList.add('hidden');

  const q = questions[currentIndex];
  const total = questions.length;

  progressLabel.textContent = `Question ${currentIndex + 1} of ${total}`;
  progressFill.style.width = `${((currentIndex) / total) * 100}%`;
  questionText.textContent = q.question;

  optionsContainer.innerHTML = '';

  Object.entries(q.options).forEach(([key, value]) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn';
    btn.innerHTML = `<span class="label">${key}</span> ${value}`;
    btn.addEventListener('click', () => handleAnswer(btn, key, q.answer));
    optionsContainer.appendChild(btn);
  });
}

function handleAnswer(selectedBtn, selectedKey, correctKey) {
  if (answered) return;
  answered = true;

  const allBtns = optionsContainer.querySelectorAll('.option-btn');

  allBtns.forEach(btn => {
    btn.disabled = true;
    const btnKey = btn.querySelector('.label').textContent.trim();
    if (btnKey === correctKey) {
      btn.classList.add('correct');
    }
  });

  if (selectedKey === correctKey) {
    score++;
  } else {
    selectedBtn.classList.add('wrong');
  }

  nextBtn.classList.remove('hidden');

  const isLast = currentIndex === questions.length - 1;
  nextBtn.textContent = isLast ? 'See Results' : 'Next Question';
}

nextBtn.addEventListener('click', () => {
  currentIndex++;
  if (currentIndex < questions.length) {
    renderQuestion();
  } else {
    showResults();
  }
});

// --- Results Screen Logic ---

function showResults() {
  const total = questions.length;

  progressFill.style.width = '100%';

  let emoji, message;

  if (score === total) {
    emoji = '🏆';
    message = 'Perfect score! Outstanding work!';
  } else if (score >= total * 0.6) {
    emoji = '🎉';
    message = 'Great job! Keep it up!';
  } else {
    emoji = '📚';
    message = 'Keep studying — you\'ll get there!';
  }

  scoreEmoji.textContent = emoji;
  scoreText.textContent = `You got ${score} out of ${total} correct!`;
  scoreMessage.textContent = message;

  showScreen(resultsScreen);
}

retryBtn.addEventListener('click', () => {
  currentIndex = 0;
  score = 0;
  showScreen(quizScreen);
  renderQuestion();
});

newQuizBtn.addEventListener('click', () => {
  questions = [];
  currentIndex = 0;
  score = 0;
  topicInput.value = '';
  generateBtn.disabled = true;
  inputError.classList.add('hidden');
  showScreen(inputScreen);
});

// --- Helpers ---

function showScreen(screen) {
  [inputScreen, quizScreen, resultsScreen].forEach(s => {
    s.classList.add('hidden');
    s.classList.remove('active');
  });
  screen.classList.remove('hidden');
  screen.classList.add('active');
}
