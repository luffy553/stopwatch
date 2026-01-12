
(function(){
  const display = document.getElementById('timeDisplay');
  const startPauseBtn = document.getElementById('startPause');
  const resetBtn = document.getElementById('resetBtn');
  const lapBtn = document.getElementById('lapBtn');
  const lapsList = document.getElementById('lapsList');
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;


  const savedTheme = localStorage.getItem('stopwatch:theme');
  if(savedTheme){
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggle.setAttribute('aria-pressed', savedTheme === 'dark' ? 'true' : 'false');
  } else {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if(prefersDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeToggle.setAttribute('aria-pressed','true');
    }
  }

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? '' : 'dark';
    if(next === 'dark'){
      document.documentElement.setAttribute('data-theme','dark');
      themeToggle.setAttribute('aria-pressed','true');
      localStorage.setItem('stopwatch:theme','dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      themeToggle.setAttribute('aria-pressed','false');
      localStorage.setItem('stopwatch:theme','light');
    }
  });

 
  let running = false;
  let startTime = 0;
  let elapsed = 0;
  let rafId = null;
  let laps = [];

  function formatTime(ms){
    const totalCentis = Math.floor(ms / 10);
    const centis = totalCentis % 100;
    const totalSeconds = Math.floor(totalCentis / 100);
    const seconds = totalSeconds % 60;
    const minutes = Math.floor(totalSeconds / 60) % 60;
    const hours = Math.floor(totalSeconds / 3600);
    if(hours > 0){
      return `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${String(centis).padStart(2,'0')}`;
    }
    return `${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}.${String(centis).padStart(2,'0')}`;
  }

  function updateDisplay(){
    const diff = running ? (performance.now() - startTime + elapsed) : elapsed;
    display.textContent = formatTime(diff);
  }

  function tick(){
    updateDisplay();
    rafId = requestAnimationFrame(tick);
  }

  function start(){
    if(running) return;
    startTime = performance.now();
    running = true;
    startPauseBtn.textContent = 'Pause';
    startPauseBtn.setAttribute('aria-pressed', 'true');
    lapBtn.disabled = false;
    resetBtn.disabled = false;
    rafId = requestAnimationFrame(tick);
  }

  function pause(){
    if(!running) return;
    elapsed += performance.now() - startTime;
    running = false;
    startPauseBtn.textContent = 'Start';
    startPauseBtn.setAttribute('aria-pressed','false');
    if(rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function reset(){
    running = false;
    startTime = 0;
    elapsed = 0;
    laps = [];
    display.textContent = '00:00.00';
    lapsList.innerHTML = '';
    startPauseBtn.textContent = 'Start';
    startPauseBtn.setAttribute('aria-pressed','false');
    lapBtn.disabled = true;
    resetBtn.disabled = true;
    if(rafId) cancelAnimationFrame(rafId);
    rafId = null;
  }

  function lap(){
    const now = running ? (performance.now() - startTime + elapsed) : elapsed;
    laps.unshift(now);
    renderLaps();
  }

  function renderLaps(){
    lapsList.innerHTML = '';
    laps.forEach((t, i) => {
      const li = document.createElement('li');
      li.className = 'lap-item';
      const index = document.createElement('div');
      index.textContent = `Lap ${laps.length - i}`;
      const time = document.createElement('div');
      time.textContent = formatTime(t);
      li.appendChild(index);
      li.appendChild(time);
      lapsList.appendChild(li);
    });
  }


  startPauseBtn.addEventListener('click', () => {
    if(running) pause(); else start();
  });
  resetBtn.addEventListener('click', reset);
  lapBtn.addEventListener('click', lap);

  window.addEventListener('keydown', (e) => {
    if(e.code === 'Space'){
      e.preventDefault();
      if(running) pause(); else start();
    } else if(e.key.toLowerCase() === 'l'){
      if(!lapBtn.disabled) lap();
    } else if(e.key.toLowerCase() === 'r'){
      reset();
    }
  });

  reset();

 
  window.__stopwatch = { start, pause, reset, lap, formatTime };
})();