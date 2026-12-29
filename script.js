// Jharkhand Kakshpal — site behaviour + free mock test engine
(function () {
  // Mobile nav, active link, back-to-top, year
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? '✕' : '☰';
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') links.classList.remove('open');
    });
  }
  var page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    var href = (a.getAttribute('href') || '').split('#')[0];
    if (href === page && !a.classList.contains('nav-cta')) a.classList.add('active');
  });
  var toTop = document.getElementById('toTop');
  if (toTop) {
    window.addEventListener('scroll', function () {
      toTop.style.display = window.scrollY > 500 ? 'block' : 'none';
    }, { passive: true });
    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // Free mock test engine (only on test-series.html where QUESTIONS exists)
  var form = document.getElementById('quiz');
  if (!form || typeof QUESTIONS === 'undefined') return;
  var prog = document.getElementById('progress');
  var fill = document.getElementById('progressFill');
  var total = QUESTIONS.length;
  var sec = 0, iv = null;
  var tm = document.getElementById('timer');
  var submitBtn = document.getElementById('submitBtn');
  var restartBtn = document.getElementById('restartBtn');
  var result = document.getElementById('result');

  function fmt(s) { return '⏱ ' + String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function updateProgress() {
    var done = form.querySelectorAll('input:checked').length;
    prog.textContent = done + '/' + total + ' हल किए';
    if (fill) fill.style.width = (done / total * 100) + '%';
  }
  function render() {
    form.innerHTML = '';
    sec = 0; if (tm) tm.textContent = fmt(0);
    QUESTIONS.forEach(function (q, i) {
      var d = document.createElement('div');
      d.className = 'q'; d.id = 'q' + i;
      d.innerHTML = '<p>' + (i + 1) + '. ' + q.q + '</p>' +
        q.o.map(function (o, j) {
          return '<label><input type="radio" name="q' + i + '" value="' + j + '">' + 'ABCD'[j] + ') ' + o + '</label>';
        }).join('');
      form.appendChild(d);
    });
    updateProgress();
    result.hidden = true; result.innerHTML = '';
    submitBtn.disabled = false;
    if (restartBtn) restartBtn.hidden = true;
    clearInterval(iv);
    iv = setInterval(function () { sec++; if (tm) tm.textContent = fmt(sec); }, 1000);
  }
  form.addEventListener('change', function (e) {
    var qBox = e.target.closest('.q');
    if (qBox) {
      qBox.querySelectorAll('label').forEach(function (l) { l.classList.remove('selected'); });
      e.target.closest('label').classList.add('selected');
    }
    updateProgress();
  });
  submitBtn.onclick = function () {
    clearInterval(iv);
    var correct = 0, wrong = 0, attempted = 0;
    QUESTIONS.forEach(function (q, i) {
      var sel = form.querySelector('input[name=q' + i + ']:checked');
      var labels = document.querySelectorAll('#q' + i + ' label');
      labels[q.a].classList.add('correct');
      if (sel) {
        attempted++;
        if (+sel.value === q.a) correct++;
        else { wrong++; labels[+sel.value].classList.add('wrong'); }
      }
      form.querySelectorAll('input[name=q' + i + ']').forEach(function (r) { r.disabled = true; });
      var e = document.createElement('div');
      e.className = 'exp';
      e.innerHTML = '✅ सही जवाब: <strong>' + 'ABCD'[q.a] + ') ' + q.o[q.a] + '</strong><br>' + q.e;
      document.getElementById('q' + i).appendChild(e);
    });
    var marks = correct * 3 - wrong * 1;
    var maxMarks = total * 3;
    var pct = Math.round(correct / total * 100);
    var msg = pct >= 80 ? 'बहुत बढ़िया! आप सही दिशा में हैं। 🎉'
      : pct >= 50 ? 'अच्छा है, थोड़ी और प्रैक्टिस करें।'
      : 'झारखंड GK से शुरुआत करें, सुधार ज़रूर होगा।';
    result.hidden = false;
    result.innerHTML = '<div class="score">' + correct + '/' + total + '</div>' +
      '<p><strong>' + pct + '% सही</strong> · अंक (+3/−1): <strong>' + marks + ' / ' + maxMarks + '</strong></p>' +
      '<p>' + msg + '</p>' +
      '<p>हल किए: ' + attempted + ' प्रश्न · सही: ' + correct + ' · गलत: ' + wrong + ' · समय: ' + fmt(sec).replace('⏱ ', '') + '</p>' +
      '<p>नीचे हर प्रश्न का सही उत्तर और व्याख्या देखें। <a href="syllabus.html">सिलेबस</a> · <a href="exam-date.html">दौड़ तिथि</a></p>';
    result.scrollIntoView({ behavior: 'smooth' });
    submitBtn.disabled = true;
    if (restartBtn) restartBtn.hidden = false;
  };
  if (restartBtn) restartBtn.onclick = function () {
    render();
    document.querySelector('.quiz-bar').scrollIntoView({ behavior: 'smooth' });
  };
  render();
})();
