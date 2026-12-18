// ===== Shared helper and code viewer =====
const $ = s => document.querySelector(s);

// Show the real HTML of a demo (runs before any demo changes it)
document.querySelectorAll('[data-source]').forEach(pre => {
  pre.textContent = $(pre.dataset.source).outerHTML;
});

// ===== 1. Request flow simulation =====
let notes = [];
try { notes = JSON.parse(localStorage.getItem('notes')) || []; } catch (e) {}
function save() { try { localStorage.setItem('notes', JSON.stringify(notes)); } catch (e) {} }
function showNotes() {
  $('#notes').replaceChildren(...notes.map(n => {
    const li = document.createElement('li');
    li.textContent = n;
    return li;
  }));
}
const wait = ms => new Promise(r => setTimeout(r, ms));
$('#send').onclick = async () => {
  const text = $('#note').value.trim();
  const steps = document.querySelectorAll('#flow li');
  steps.forEach(s => s.classList.remove('on'));
  $('#send').disabled = true;
  $('#status').textContent = 'Sending…';
  for (let i = 0; i < steps.length; i++) {
    steps[i].classList.add('on');
    await wait(500);
    if (i === 2 && !text) break;
  }
  if (text) { notes.push(text); save(); showNotes(); $('#note').value = ''; }
  $('#status').textContent = text ? '201 Created: note saved.' : '400 Bad Request: type a note first.';
  $('#send').disabled = false;
};
$('#clear').onclick = () => { notes = []; save(); showNotes(); $('#status').textContent = 'All notes deleted.'; };
showNotes();

// ===== 2, 3 and 5. HTML form, Flexbox playground and quiz =====
// 2. Form (only runs when the browser validation passes)
$('#signup').onsubmit = e => {
  e.preventDefault();
  $('#signup output').textContent = `Thanks, ${$('#name').value}. Your details passed validation (nothing was sent).`;
};
// 3. Flexbox playground
function updateBox() {
  const j = $('#justify').value, g = $('#gap').value + 'px';
  $('#box').style.justifyContent = j;
  $('#box').style.gap = g;
  $('#cssOut').textContent = `.box {\n  display: flex;\n  justify-content: ${j};\n  gap: ${g};\n}`;
}
$('#justify').onchange = $('#gap').oninput = updateBox;
updateBox();
// 5. Quiz
const quiz = [
  { q: 'Which language gives a page its structure?', a: ['CSS', 'HTML', 'JavaScript'], c: 1 },
  { q: 'Which CSS property sets the space inside a border?', a: ['padding', 'margin', 'gap'], c: 0 },
  { q: 'What does DOM stand for?', a: ['Data Object Method', 'Digital Order Model', 'Document Object Model'], c: 2 }
];
let current = 0, score = 0;
function showQuestion() {
  const item = quiz[current];
  $('#question').textContent = `Question ${current + 1} of ${quiz.length}: ${item.q}`;
  $('#result').textContent = '';
  $('#next').hidden = true;
  $('#answers').replaceChildren(...item.a.map((text, i) => {
    const b = document.createElement('button');
    b.className = 'btn btn-outline-primary';
    b.textContent = text;
    b.onclick = () => checkAnswer(i, b);
    return b;
  }));
}
function checkAnswer(choice, button) {
  const item = quiz[current];
  const right = choice === item.c;
  if (right) score++;
  document.querySelectorAll('#answers button').forEach(b => b.disabled = true);
  button.className = right ? 'btn btn-success' : 'btn btn-danger';
  $('#result').textContent = `${right ? 'Correct.' : 'Not quite. The answer is ' + item.a[item.c] + '.'} Score: ${score}/${quiz.length}`;
  $('#next').textContent = current === quiz.length - 1 ? 'Restart quiz' : 'Next question';
  $('#next').hidden = false;
}
$('#next').onclick = () => {
  current = (current + 1) % quiz.length;
  if (current === 0) score = 0;
  showQuestion();
};
$('#quizCode').textContent = checkAnswer.toString();
showQuestion();

// ===== 4. Bootstrap responsive preview =====
const frame = $('#preview'), box = $('#frameBox'), wrap = $('#frameWrap');
const grid = $('#gridTpl').innerHTML.trim();
$('#gridCode').textContent = grid;
const sizeText = {
  360: 'Phone (360px wide): 1 card per row, from the class col-12',
  640: 'Tablet (640px wide): 2 cards per row, from the class col-sm-6',
  1000: 'Desktop (1000px wide): 4 cards per row, from the class col-lg-3'
};
let width = 360;

function build() {
  const theme = 'light';
  frame.srcdoc = `<!DOCTYPE html><html data-bs-theme="${theme}"><head>
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
<style>body{padding:12px} .card{text-align:center;font-weight:700;background:#3b46d6;color:#fff}</style>
</head><body>${grid}</body></html>`;
}
function fit() {
  const avail = wrap.clientWidth || width;
  const scale = Math.min(1, avail / width);
  frame.style.width = width + 'px';
  frame.style.height = '10px';
  const h = frame.contentDocument?.documentElement.scrollHeight || 200;
  frame.style.height = h + 'px';
  frame.style.transform = `scale(${scale})`;
  box.style.width = Math.floor(width * scale) + 'px';
  box.style.height = Math.ceil(h * scale) + 2 + 'px';
  $('#scaleNote').textContent = scale < 1 ? 'The preview is shrunk to fit your screen. The cards still follow the ' + width + 'px layout.' : '';
}
frame.onload = fit;
window.addEventListener('resize', fit);
document.querySelectorAll('#sizes button').forEach(btn => btn.onclick = () => {
  width = +btn.dataset.w;
  document.querySelectorAll('#sizes button').forEach(x => x.classList.toggle('active', x === btn));
  $('#sizeNote').textContent = sizeText[width];
  fit();
});
$('#sizeNote').textContent = sizeText[width];
build();

// ===== 6. Study planner =====
let tasks = [], filter = 'all', removed = null;
try { tasks = JSON.parse(localStorage.getItem('tasks')) || []; } catch (e) {}

function render() {
  try { localStorage.setItem('tasks', JSON.stringify(tasks)); } catch (e) {}
  const shown = tasks.filter(t => filter === 'all' || t.done === (filter === 'done'));
  $('#tasks').replaceChildren(...shown.map(t => {
    const li = document.createElement('li');
    li.className = 'list-group-item d-flex gap-2 align-items-center';
    const label = document.createElement('label');
    label.className = 'flex-grow-1';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.className = 'form-check-input me-2';
    box.checked = t.done;
    box.onchange = () => { t.done = box.checked; render(); };
    const text = document.createElement('span');
    text.textContent = t.title;
    if (t.done) text.className = 'done';
    label.append(box, text);
    const del = document.createElement('button');
    del.className = 'btn btn-sm btn-outline-danger';
    del.textContent = 'Delete';
    del.onclick = () => {
      removed = t;
      tasks = tasks.filter(x => x !== t);
      $('#undo').hidden = false;
      render();
    };
    li.append(label, del);
    return li;
  }));
  const done = tasks.filter(t => t.done).length;
  $('#bar').style.width = (tasks.length ? done / tasks.length * 100 : 0) + '%';
  $('#count').textContent = tasks.length ? `${done} of ${tasks.length} tasks done` : 'No tasks yet. Add your first one.';
}

$('#taskForm').onsubmit = e => {
  e.preventDefault();
  const title = $('#task').value.trim();
  if (!title) return;
  tasks.push({ title, done: false });
  e.target.reset();
  render();
};
$('#undo').onclick = () => { tasks.push(removed); $('#undo').hidden = true; render(); };
document.querySelectorAll('#filters button').forEach(b => b.onclick = () => {
  filter = b.dataset.filter;
  document.querySelectorAll('#filters button').forEach(x => x.classList.toggle('active', x === b));
  render();
});
$('#export').onclick = () => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(tasks, null, 2)], { type: 'application/json' }));
  link.download = 'tasks.json';
  link.click();
  URL.revokeObjectURL(link.href);
};
render();


// ===== 0. Introduction (typing effect, skill chips) =====
{
  const roles = ['a CET138 student', 'an aspiring full stack developer', 'someone who enjoys building for the web'];
  const typed = $('#typed');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typed.textContent = roles[1];
  } else {
    let r = 0, c = 0, deleting = false;
    (function tick() {
      const word = roles[r];
      c += deleting ? -1 : 1;
      typed.textContent = word.slice(0, c);
      let delay = deleting ? 35 : 70;
      if (!deleting && c === word.length) { deleting = true; delay = 1400; }
      else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 300; }
      setTimeout(tick, delay);
    })();
  }

  const skills = {
    stack: ['Full stack concepts', 'How the front end, the server and the database work together in one request.', '#fullstack'],
    html: ['HTML', 'Semantic page structure and accessible forms that the browser can validate.', '#html'],
    css: ['CSS', 'Flexbox layouts, transitions and CSS variables for consistent styling.', '#css'],
    bootstrap: ['Bootstrap', 'A responsive grid, cards and a modal that adapt to phone, tablet and desktop.', '#bootstrap'],
    js: ['JavaScript', 'Events, arrays, objects and DOM updates, used in the quiz and the study planner.', '#js']
  };
  const chips = document.querySelectorAll('#skillChips button');
  function showSkill(key) {
    const [title, text, link] = skills[key];
    $('#skillTitle').textContent = title;
    $('#skillText').textContent = text;
    $('#skillLink').href = link;
    chips.forEach(b => b.classList.toggle('active', b.dataset.skill === key));
  }
  chips.forEach(b => b.onclick = () => showSkill(b.dataset.skill));
  showSkill('stack');
}
