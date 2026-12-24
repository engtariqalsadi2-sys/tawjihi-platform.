
const DEFAULT_LESSONS = [
  {
    id: 'l1',
    unit: 'التفاضل',
    title: 'متوسط التغير والمشتقة الأولى',
    summary: 'التعرف على مفهوم ميل القاطع وكيف يتحول إلى ميل المماس باستخدام النهاية.',
    formula: '$$f'(x_0) = \\lim_{h \\to 0} \\frac{f(x_0 + h) - f(x_0)}{h}$$',
    hint: 'ابدأ بتعويض $x_0 + h$ داخل الدالة ثم بسّط البسط واخرج $h$ عاملاً مشتركاً.'
  },
  {
    id: 'l2',
    unit: 'التفاضل',
    title: 'قواعد الاشتقاق وقاعدة السلسلة',
    summary: 'إتقان مشتقة الضرب والقسمة والدوال المركبة بسرعة ودقة.',
    formula: '$$\\frac{d}{dx}[f(g(x))] = f'(g(x)) \\cdot g'(x)$$',
    hint: 'اشتق الدالة الخارجية أولاً مع إبقاء الداخلية كما هي، ثم اضرب بمشتقة الداخلية.'
  },
  {
    id: 'l3',
    unit: 'التكامل',
    title: 'التكامل غير المحدود والتعويض',
    summary: 'العودة من المشتقة إلى الدالة الأصلية وإضافة ثابت التكامل $C$.',
    formula: '$$\\int x^n \\, dx = \\frac{x^{n+1}}{n+1} + C, \\quad n \\neq -1$$',
    hint: 'ابحث عن دالة ومشتقتها داخل التكامل لتطبيق طريقة التعويض.'
  },
  {
    id: 'l4',
    unit: 'المصفوفات',
    title: 'المحددات والنظير الضربي',
    summary: 'حساب محدد المصفوفة $2\\times 2$ واستخدامه في حل أنظمة المعادلات.',
    formula: '$$A^{-1} = \\frac{1}{ad - bc} \\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$$',
    hint: 'تأكد أولاً أن المحدد $ad - bc \\neq 0$ قبل إيجاد النظير الضربي.'
  }
];

const DEFAULT_QUESTIONS = [
  {
    id: 'q1',
    unit: 'التفاضل',
    text: 'إذا كان $f(x) = x^3 - 2x$، فما قيمة $f'(2)$؟',
    options: ['10', '12', '8', '6'],
    correct: 0
  },
  {
    id: 'q2',
    unit: 'التكامل',
    text: 'ما قيمة التكامل $\\int 2x \\, dx$؟',
    options: ['$x^2 + C$', '$2x^2 + C$', '$x + C$', '$\\frac{x^2}{2} + C$'],
    correct: 0
  },
  {
    id: 'q3',
    unit: 'المصفوفات',
    text: 'إذا كانت $A = \\begin{pmatrix} 3 & 1 \\\\ 2 & 4 \\end{pmatrix}$، فما قيمة المحدد $|A|$؟',
    options: ['10', '14', '12', '8'],
    correct: 0
  }
];

const state = {
  completedLessons: JSON.parse(localStorage.getItem('tw_completed') || '[]'),
  questions: JSON.parse(localStorage.getItem('tw_questions') || JSON.stringify(DEFAULT_QUESTIONS)),
  lastScore: Number(localStorage.getItem('tw_last_score') || 0),
  activeLessonId: DEFAULT_LESSONS[0].id
};

function renderMath() {
  if (window.renderMathInElement) {
    renderMathInElement(document.body, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '$', right: '$', display: false }
      ]
    });
  }
}

function navigate(route) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.getElementById(`view-${route}`).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.route === route));
  if (route === 'lab') drawDerivativeLab();
  renderMath();
}

document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => navigate(btn.dataset.route));
});

function updateDashboard() {
  document.getElementById('statCompleted').textContent = state.completedLessons.length;
  document.getElementById('statScore').textContent = `${state.lastScore}%`;

  const checklist = document.getElementById('studyChecklist');
  checklist.innerHTML = DEFAULT_LESSONS.map(l => {
    const done = state.completedLessons.includes(l.id);
    return `<li><input type="checkbox" ${done ? 'checked' : ''} onchange="toggleLessonComplete('${l.id}')" /> <span>${l.unit}: ${l.title}</span></li>`;
  }).join('');
}

function toggleLessonComplete(id) {
  if (state.completedLessons.includes(id)) {
    state.completedLessons = state.completedLessons.filter(x => x !== id);
  } else {
    state.completedLessons.push(id);
  }
  localStorage.setItem('tw_completed', JSON.stringify(state.completedLessons));
  updateDashboard();
  renderLessons();
}

function renderLessons() {
  const list = document.getElementById('lessonsList');
  list.innerHTML = DEFAULT_LESSONS.map(l => {
    const done = state.completedLessons.includes(l.id) ? ' ✅' : '';
    return `<button class="lesson-item ${l.id === state.activeLessonId ? 'active' : ''}" onclick="selectLesson('${l.id}')">
      <small>${l.unit}</small>
      <div><strong>${l.title}${done}</strong></div>
    </button>`;
  }).join('');

  const active = DEFAULT_LESSONS.find(l => l.id === state.activeLessonId);
  const isDone = state.completedLessons.includes(active.id);
  document.getElementById('lessonViewer').innerHTML = `
    <span class="pill" style="background:#e0f2fe;color:#0f4c81">${active.unit}</span>
    <h3>${active.title}</h3>
    <p>${active.summary}</p>
    <div style="margin:16px 0;font-size:1.15rem;">${active.formula}</div>
    <button class="btn-outline" onclick="document.getElementById('hintBox').style.display='block'">إظهار التلميح</button>
    <button class="btn-primary" onclick="toggleLessonComplete('${active.id}')">${isDone ? 'إلغاء الإكمال' : 'تحديد كمكتمل'}</button>
    <div id="hintBox" class="hint-box" style="display:none;">💡 ${active.hint}</div>
  `;
  renderMath();
}

function selectLesson(id) {
  state.activeLessonId = id;
  renderLessons();
}

function initChart() {
  const ctx = document.getElementById('progressChart');
  if (!ctx || !window.Chart) return;
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['التفاضل', 'تطبيقات التفاضل', 'التكامل', 'المصفوفات'],
      datasets: [{
        label: 'نسبة الإنجاز %',
        data: [75, 40, 60, 50],
        backgroundColor: ['#0f4c81', '#0ea5e9', '#10b981', '#6366f1'],
        borderRadius: 8
      }]
    },
    options: { responsive: true, scales: { y: { beginAtZero: true, max: 100 } } }
  });
}

function drawDerivativeLab() {
  const canvas = document.getElementById('derivativeCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const x0 = parseFloat(document.getElementById('x0Slider').value);
  const h = parseFloat(document.getElementById('hSlider').value);

  document.getElementById('x0Val').textContent = x0.toFixed(1);
  document.getElementById('hVal').textContent = h.toFixed(2);

  const f = x => x * x;
  const y0 = f(x0);
  const x1 = x0 + h;
  const y1 = f(x1);
  const secSlope = (y1 - y0) / h;
  const tanSlope = 2 * x0;

  document.getElementById('secSlope').textContent = secSlope.toFixed(2);
  document.getElementById('tanSlope').textContent = tanSlope.toFixed(2);

  const w = canvas.width, ht = canvas.height;
  const cx = w / 2, cy = ht - 60, scale = 42;
  const toX = x => cx + x * scale;
  const toY = y => cy - y * scale;

  ctx.clearRect(0, 0, w, ht);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.moveTo(cx, 0); ctx.lineTo(cx, ht); ctx.stroke();

  ctx.strokeStyle = '#0f4c81'; ctx.lineWidth = 2.5; ctx.beginPath();
  for (let x = -4; x <= 4; x += 0.05) {
    const px = toX(x), py = toY(f(x));
    if (x === -4) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Tangent line
  ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.moveTo(toX(x0 - 2), toY(y0 - 2 * tanSlope));
  ctx.lineTo(toX(x0 + 2), toY(y0 + 2 * tanSlope));
  ctx.stroke(); ctx.setLineDash([]);

  // Secant line
  ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(toX(x0 - 1.5), toY(y0 - 1.5 * secSlope));
  ctx.lineTo(toX(x1 + 1), toY(y1 + 1 * secSlope));
  ctx.stroke();

  ctx.fillStyle = '#0f4c81'; ctx.beginPath(); ctx.arc(toX(x0), toY(y0), 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(toX(x1), toY(y1), 5, 0, Math.PI * 2); ctx.fill();
}

['x0Slider', 'hSlider'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', drawDerivativeLab);
});

function renderQuestions() {
  const unit = document.getElementById('unitFilter').value;
  const filtered = unit === 'all' ? state.questions : state.questions.filter(q => q.unit === unit);
  const container = document.getElementById('questionsContainer');
  container.innerHTML = filtered.map((q, idx) => `
    <div class="question-card">
      <strong>س${idx + 1} (${q.unit}):</strong> ${q.text}
      ${q.options.map((opt, i) => `
        <label class="option-label">
          <input type="radio" name="q_${q.id}" value="${i}" /> ${opt}
        </label>
      `).join('')}
    </div>
  `).join('');
  renderMath();
}

function submitExam() {
  const unit = document.getElementById('unitFilter').value;
  const filtered = unit === 'all' ? state.questions : state.questions.filter(q => q.unit === unit);
  if (!filtered.length) return;
  let score = 0;
  filtered.forEach(q => {
    const selected = document.querySelector(`input[name="q_${q.id}"]:checked`);
    if (selected && Number(selected.value) === q.correct) score++;
  });
  const pct = Math.round((score / filtered.length) * 100);
  state.lastScore = pct;
  localStorage.setItem('tw_last_score', pct);
  updateDashboard();
  const res = document.getElementById('examResult');
  res.style.display = 'block';
  res.textContent = `نتيجتك: ${score} من ${filtered.length} (${pct}%)`;
}

function resetExam() {
  document.getElementById('examResult').style.display = 'none';
  renderQuestions();
}

document.getElementById('addQuestionForm').addEventListener('submit', e => {
  e.preventDefault();
  const newQ = {
    id: 'q_' + Date.now(),
    unit: document.getElementById('qUnit').value,
    text: document.getElementById('qText').value,
    options: [
      document.getElementById('opt0').value,
      document.getElementById('opt1').value,
      document.getElementById('opt2').value,
      document.getElementById('opt3').value
    ],
    correct: Number(document.getElementById('qCorrect').value) - 1
  };
  state.questions.push(newQ);
  localStorage.setItem('tw_questions', JSON.stringify(state.questions));
  e.target.reset();
  renderQuestions();
  alert('تمت إضافة السؤال بنجاح إلى بنك الأسئلة!');
});

function toggleTutor() {
  document.getElementById('tutorDrawer').classList.toggle('open');
}

function sendTutorMessage(e) {
  e.preventDefault();
  const input = document.getElementById('tutorInput');
  const text = input.value.trim();
  if (!text) return;
  const msgs = document.getElementById('tutorMessages');
  msgs.innerHTML += `<div class="msg user">${text}</div>`;
  let reply = 'سؤال ممتاز! أنصحك بمراجعة خطوات الدرس وتطبيق قاعدة الاشتقاق المناسبة خطوة بخطوة.';
  if (text.includes('مشتقة') || text.includes('تفاضل')) reply = 'تذكّر: مشتقة $x^n$ هي $n x^{n-1}$، وفي الدوال المركبة نستخدم قاعدة السلسلة.';
  if (text.includes('تكامل')) reply = 'في التكامل غير المحدود لا تنسَ إضافة ثابت التكامل $+ C$ في النهاية.';
  if (text.includes('مصفوفة') || text.includes('محدد')) reply = 'محدد المصفوفة $2\\times 2$ هو حاصل ضرب القطر الرئيسي مطروحاً منه حاصل ضرب القطر الثانوي.';
  msgs.innerHTML += `<div class="msg bot">${reply}</div>`;
  input.value = '';
  msgs.scrollTop = msgs.scrollHeight;
  renderMath();
}

window.addEventListener('DOMContentLoaded', () => {
  updateDashboard();
  renderLessons();
  renderQuestions();
  initChart();
  drawDerivativeLab();
  setTimeout(renderMath, 400);
});
