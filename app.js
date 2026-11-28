(() => {
  'use strict';

  const ROWS = 6;
  const COLS = 5;
  const FLIP_STEP = 280;
  const FLIP_HALF = 250;

  // ---------------- textos / strings ----------------
  const I18N = {
    pt: {
      htmlLang: 'pt-BR',
      enter: 'ENTER',
      notEnough: 'só palavras com 5 letras',
      notWord: 'essa palavra não é aceita',
      wins: ['Genial', 'Magnífico', 'Impressionante', 'Muito bem', 'Boa', 'Ufa, essa foi por pouco'],
      lost: 'A palavra era',
      won: 'Você acertou',
      inTries: (n) => `em ${n} ${n === 1 ? 'tentativa' : 'tentativas'}`,
      share: 'Compartilhar',
      copied: 'Resultado copiado',
      copyFail: 'Não foi possível copiar',
      next: 'Próxima palavra',
      counter: (i, n) => `palavra ${i} de ${n}`,
      progress: (d, n) => d === 0 ? `${n} palavras` : `${d} de ${n} jogadas`,
      finishedTitle: 'Fim do dicionário',
      finished: (n) => `Você jogou todas as ${n} palavras. Quer começar de novo?`,
      restart: 'Recomeçar',
      statsTitle: 'Estatísticas',
      played: 'jogos',
      winPct: '% vitórias',
      streak: 'sequência',
      best: 'melhor seq.',
      dist: 'Distribuição de tentativas',
      left: (n) => `Faltam ${n} palavras`,
      helpTitle: 'Como jogar',
      help: `
        <p>Descubra a palavra certa em <b>6 tentativas</b>. Cada tentativa deve ser uma palavra válida de 5 letras.</p>
        <p>Depois de cada tentativa, as letras mudam de cor:</p>
        <div class="example">${ex('PRATO', 0, 'correct')}</div>
        <p>A letra <b>P</b> está na palavra e na posição certa.</p>
        <div class="example">${ex('VERDE', 2, 'present')}</div>
        <p>A letra <b>R</b> está na palavra, mas em outra posição.</p>
        <div class="example">${ex('CINZA', 3, 'absent')}</div>
        <p>A letra <b>Z</b> não está na palavra.</p>
        <p>Acentos e cedilha são preenchidos automaticamente. Toque numa letra para editar aquela posição.</p>
        <p>As palavras não se repetem até você jogar todas. Seu progresso fica salvo neste navegador.</p>`,
      updating: 'Atualizando o Palavras',
      updatingSub: 'Seu progresso continua salvo.',
      updateSection: 'Atualizações',
      updateInfo: 'O app procura uma nova versão sempre que é aberto e se atualiza sozinho.',
      checkUpdate: 'Procurar atualização',
      checking: 'Procurando…',
      updateLatest: 'Você já está na versão mais recente',
      updateFound: 'Nova versão encontrada. Atualizando…',
      updateFailed: 'Não foi possível procurar. Verifique a conexão.',
      updateOff: 'Atualizações automáticas só funcionam no app publicado',
      version: 'versão',
      aria: { help: 'Ajuda', stats: 'Estatísticas', home: 'Trocar idioma', board: 'Tabuleiro', keyboard: 'Teclado', close: 'Fechar', del: 'Apagar' },
    },
    en: {
      htmlLang: 'en',
      enter: 'ENTER',
      notEnough: 'not enough letters',
      notWord: 'not in word list',
      wins: ['Genius', 'Magnificent', 'Impressive', 'Splendid', 'Great', 'Phew, just made it'],
      lost: 'The word was',
      won: 'You got it',
      inTries: (n) => `in ${n} ${n === 1 ? 'try' : 'tries'}`,
      share: 'Share',
      copied: 'Result copied',
      copyFail: 'Could not copy',
      next: 'Next word',
      counter: (i, n) => `word ${i} of ${n}`,
      progress: (d, n) => d === 0 ? `${n} words` : `${d} of ${n} played`,
      finishedTitle: 'Dictionary complete',
      finished: (n) => `You played all ${n} words. Start over?`,
      restart: 'Start over',
      statsTitle: 'Statistics',
      played: 'played',
      winPct: 'win %',
      streak: 'streak',
      best: 'best streak',
      dist: 'Guess distribution',
      left: (n) => `${n} words left`,
      helpTitle: 'How to play',
      help: `
        <p>Find the hidden word in <b>6 tries</b>. Each guess must be a valid 5-letter word.</p>
        <p>After each guess, the tiles change color:</p>
        <div class="example">${ex('PLANT', 0, 'correct')}</div>
        <p><b>P</b> is in the word and in the right spot.</p>
        <div class="example">${ex('STORM', 2, 'present')}</div>
        <p><b>O</b> is in the word but in another spot.</p>
        <div class="example">${ex('QUICK', 3, 'absent')}</div>
        <p><b>C</b> is not in the word.</p>
        <p>Tap a tile to edit that position.</p>
        <p>Words never repeat until you have played them all. Your progress is saved in this browser.</p>`,
      updating: 'Updating Palavras',
      updatingSub: 'Your progress stays saved.',
      updateSection: 'Updates',
      updateInfo: 'The app looks for a new version every time it opens and updates itself.',
      checkUpdate: 'Check for updates',
      checking: 'Checking…',
      updateLatest: "You're on the latest version",
      updateFound: 'New version found. Updating…',
      updateFailed: "Couldn't check. Check your connection.",
      updateOff: 'Automatic updates only work in the published app',
      version: 'version',
      aria: { help: 'Help', stats: 'Statistics', home: 'Change language', board: 'Board', keyboard: 'Keyboard', close: 'Close', del: 'Delete' },
    },
  };

  function ex(word, idx, cls) {
    return [...word].map((ch, i) => `<div class="tile ${i === idx ? cls : ''}">${ch}</div>`).join('');
  }

  // ---------------- utilidades / utils ----------------
  const norm = (w) => w.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const $ = (id) => document.getElementById(id);

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v == null ? fallback : JSON.parse(v); } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* sem storage / no storage */ }
    },
  };

  function evaluate(guess, answer) {
    const res = Array(COLS).fill('absent');
    const left = {};
    for (let i = 0; i < COLS; i++) {
      if (guess[i] === answer[i]) res[i] = 'correct';
      else left[answer[i]] = (left[answer[i]] || 0) + 1;
    }
    for (let i = 0; i < COLS; i++) {
      if (res[i] !== 'correct' && left[guess[i]] > 0) {
        res[i] = 'present';
        left[guess[i]]--;
      }
    }
    return res;
  }

  // ---------------- dados / data ----------------
  const LANG_DATA = {};
  function langData(l) {
    if (LANG_DATA[l]) return LANG_DATA[l];
    const src = window.WORDS[l];
    const display = new Map(); // normalizada -> forma com acento / normalized -> display form
    for (const w of src.valid) if (!display.has(norm(w))) display.set(norm(w), w);
    for (const w of src.answers) display.set(norm(w), w); // respostas têm prioridade / answers win
    const answers = [...new Set(src.answers.map(norm))];
    return (LANG_DATA[l] = { display, answers });
  }

  // ---------------- progresso / progress ----------------
  // palavras:<lang>:progress = { done: [normalizadas], current: { answer, guesses } | null }
  const progressKey = (l) => `palavras:${l}:progress`;
  const statsKey = (l) => `palavras:${l}:stats`;

  function loadProgress(l) {
    const p = store.get(progressKey(l), null);
    const valid = new Set(langData(l).answers);
    const done = Array.isArray(p && p.done) ? p.done.filter((w) => valid.has(w)) : [];
    const cur = p && p.current && valid.has(p.current.answer) && Array.isArray(p.current.guesses) ? p.current : null;
    return { done, current: cur };
  }

  function saveProgress() {
    store.set(progressKey(lang), progress);
  }

  function loadStats(l) {
    return store.get(statsKey(l), { played: 0, wins: 0, streak: 0, best: 0, dist: [0, 0, 0, 0, 0, 0] });
  }

  function recordStats(won) {
    const s = loadStats(lang);
    s.played++;
    if (won) {
      s.wins++;
      s.dist[game.guesses.length - 1]++;
      s.streak++;
      s.best = Math.max(s.best, s.streak);
    } else {
      s.streak = 0;
    }
    store.set(statsKey(lang), s);
  }

  // ---------------- estado / state ----------------
  let lang = null;
  let progress = null; // { done, current }
  let game = null;     // { answer, guesses, status }
  let current = Array(COLS).fill('');
  let cursor = 0;
  let busy = false;

  const t = () => I18N[lang || 'pt'];
  const data = () => langData(lang);
  const displayOf = (key) => data().display.get(key) || key;
  const remaining = () => {
    const done = new Set(progress.done);
    return data().answers.filter((w) => !done.has(w));
  };

  function statusOf(guesses, answer) {
    if (guesses.includes(answer)) return 'won';
    if (guesses.length >= ROWS) return 'lost';
    return 'playing';
  }

  // Abre a palavra atual ou sorteia uma nova que ainda não saiu.
  // Opens the current word or draws a new one that has not been played yet.
  function loadGame() {
    current = Array(COLS).fill('');
    cursor = 0;
    // palavra que saiu da lista (ex.: nome próprio) e ainda não foi jogada é trocada
    // a word dropped from the list (e.g. a proper name) that has not been played yet is replaced
    if (progress.current && !progress.current.guesses.length && !data().answers.includes(progress.current.answer)) {
      progress.current = null;
    }
    if (progress.current) {
      const { answer, guesses } = progress.current;
      game = { answer, guesses: guesses.slice(), status: statusOf(guesses, answer) };
      return true;
    }
    const pool = remaining();
    if (!pool.length) { game = null; return false; }
    const answer = pool[Math.floor(Math.random() * pool.length)];
    progress.current = { answer, guesses: [] };
    saveProgress();
    game = { answer, guesses: [], status: 'playing' };
    return true;
  }

  function nextWord() {
    if (game && game.status !== 'playing') {
      if (!progress.done.includes(game.answer)) progress.done.push(game.answer);
      progress.current = null;
      saveProgress();
    }
    closeModal();
    if (loadGame()) renderGame();
    else showFinished();
  }

  // ---------------- telas / screens ----------------
  const homeEl = $('home');
  const gameEl = $('game');

  function showHome() {
    closeModal();
    lang = null;
    document.documentElement.lang = 'pt-BR';
    for (const l of ['pt', 'en']) {
      const p = loadProgress(l);
      const finished = p.done.length;
      $(`progress-${l}`).textContent = I18N[l].progress(finished, langData(l).answers.length);
    }
    gameEl.hidden = true;
    homeEl.hidden = false;
  }

  function startLang(l) {
    lang = l;
    store.set('palavras:lastLang', l);
    progress = loadProgress(l);
    homeEl.hidden = true;
    gameEl.hidden = false;
    applyI18n();
    if (!loadGame()) {
      renderGame(true);
      return showFinished();
    }
    renderGame();
    if (!store.get('palavras:seenHelp', false)) {
      store.set('palavras:seenHelp', true);
      showHelp();
    } else if (game.status !== 'playing') {
      setTimeout(showResult, 250);
    }
  }

  document.querySelectorAll('.lang-card').forEach((b) => {
    b.addEventListener('click', () => startLang(b.dataset.lang));
  });

  function applyI18n() {
    const tt = t();
    document.documentElement.lang = tt.htmlLang;
    $('btn-home').setAttribute('aria-label', tt.aria.home);
    $('btn-help').setAttribute('aria-label', tt.aria.help);
    $('btn-stats').setAttribute('aria-label', tt.aria.stats);
    $('modal-close').setAttribute('aria-label', tt.aria.close);
    boardEl.setAttribute('aria-label', tt.aria.board);
  }

  function renderGame(empty = false) {
    const total = data().answers.length;
    $('counter').textContent = empty ? '' : t().counter(Math.min(total, progress.done.length + 1), total);
    renderBoard(-1, empty);
    renderKeyboard();
  }

  // ---------------- tabuleiro / board ----------------
  const boardEl = $('board');
  const kbEl = $('keyboard');

  function renderBoard(animateRow = -1, empty = false) {
    boardEl.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
      const row = document.createElement('div');
      row.className = 'row';
      row.setAttribute('role', 'row');
      const guess = !empty && game.guesses[r];
      const isActive = !empty && r === game.guesses.length && game.status === 'playing';
      if (isActive) row.classList.add('active');
      else if (!guess) row.classList.add('future');

      const colors = guess ? evaluate(guess, game.answer) : null;
      const shown = guess ? [...displayOf(guess)] : null;

      for (let c = 0; c < COLS; c++) {
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.setAttribute('role', 'gridcell');
        if (guess) {
          if (r === animateRow) {
            tile.textContent = guess[c];
            tile.classList.add('filled');
          } else {
            tile.textContent = shown[c];
            tile.classList.add(colors[c]);
          }
        } else if (isActive) {
          tile.textContent = current[c];
          if (current[c]) tile.classList.add('filled');
          if (c === cursor) tile.classList.add('cursor');
          tile.addEventListener('click', () => { if (!busy) { cursor = c; renderBoard(); } });
        }
        row.appendChild(tile);
      }
      boardEl.appendChild(row);
    }
  }

  const rowEl = (r) => boardEl.children[r];

  // ---------------- teclado / keyboard ----------------
  // igual ao teclado do iPhone: apagar no fim da 3ª linha, ENTER embaixo dele
  // like the iPhone keyboard: delete at the end of row 3, ENTER right below it
  const LAYOUT = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm<', '>'];

  function renderKeyboard() {
    kbEl.innerHTML = '';
    kbEl.setAttribute('aria-label', t().aria.keyboard);
    const states = keyStates();
    LAYOUT.forEach((line, i) => {
      const row = document.createElement('div');
      row.className = `kb-row kb-row-${i + 1}`;
      for (const k of line) {
        const b = document.createElement('button');
        b.className = 'key';
        if (k === '<') {
          b.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"/><path d="m12 9 6 6"/><path d="m18 9-6 6"/></svg>';
          b.classList.add('wide');
          b.setAttribute('aria-label', t().aria.del);
          b.dataset.key = 'Backspace';
        } else if (k === '>') {
          b.textContent = t().enter;
          b.classList.add('wide');
          b.dataset.key = 'Enter';
        } else {
          b.textContent = k;
          b.dataset.key = k;
          if (states[k]) b.classList.add(states[k]);
          if (states[k] === 'absent') b.disabled = true; // letra fora da palavra / letter not in word
        }
        row.appendChild(b);
      }
      kbEl.appendChild(row);
    });
  }

  function keyStates() {
    const rank = { absent: 1, present: 2, correct: 3 };
    const out = {};
    if (!game) return out;
    for (const g of game.guesses) {
      const ev = evaluate(g, game.answer);
      for (let i = 0; i < COLS; i++) {
        if (!out[g[i]] || rank[ev[i]] > rank[out[g[i]]]) out[g[i]] = ev[i];
      }
    }
    return out;
  }

  kbEl.addEventListener('click', (e) => {
    const b = e.target.closest('.key');
    if (b) { handleKey(b.dataset.key); b.blur(); }
  });

  // ---------------- entrada / input ----------------
  function handleKey(key) {
    if (busy || !game) return;
    if (game.status !== 'playing') {
      if (key === 'Enter') nextWord();
      return;
    }
    if (key === 'Enter') return submit();
    if (key === 'Backspace') {
      if (current[cursor]) current[cursor] = '';
      else if (cursor > 0) { cursor--; current[cursor] = ''; }
      return renderBoard();
    }
    if (key === 'Delete') { current[cursor] = ''; return renderBoard(); }
    if (key === 'ArrowLeft') { cursor = Math.max(0, cursor - 1); return renderBoard(); }
    if (key === 'ArrowRight') { cursor = Math.min(COLS - 1, cursor + 1); return renderBoard(); }
    const ch = norm(key);
    if (/^[a-z]$/.test(ch)) {
      if (keyStates()[ch] === 'absent') return; // tecla desativada / disabled key
      current[cursor] = ch;
      const nextEmpty = current.findIndex((v, i) => i > cursor && !v);
      cursor = nextEmpty !== -1 ? nextEmpty : Math.min(COLS - 1, cursor + 1);
      renderBoard();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (!modalEl.hidden) {
      if (e.key === 'Escape') closeModal();
      return;
    }
    if (gameEl.hidden) return;
    if (e.key === 'Enter' && document.activeElement && document.activeElement.tagName === 'BUTTON') {
      document.activeElement.blur();
    }
    if (e.key.length === 1 || ['Enter', 'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      handleKey(e.key);
    }
  });

  function submit() {
    const r = game.guesses.length;
    if (current.some((c) => !c)) return reject(t().notEnough);
    const guess = current.join('');
    if (guess !== game.answer && !data().display.has(guess)) return reject(t().notWord);

    game.guesses.push(guess);
    current = Array(COLS).fill('');
    cursor = 0;
    game.status = statusOf(game.guesses, game.answer);
    progress.current = { answer: game.answer, guesses: game.guesses.slice() };
    if (game.status !== 'playing') {
      recordStats(game.status === 'won');
      if (!progress.done.includes(game.answer)) progress.done.push(game.answer);
    }
    saveProgress();
    reveal(r, guess);
  }

  function reject(msg) {
    toast(msg);
    const row = rowEl(game.guesses.length);
    row.classList.remove('shake');
    void row.offsetWidth;
    row.classList.add('shake');
  }

  function reveal(r, guess) {
    busy = true;
    renderBoard(r);
    const tiles = rowEl(r).children;
    const colors = evaluate(guess, game.answer);
    const shown = [...displayOf(guess)];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const step = reduce ? 0 : FLIP_STEP;
    const half = reduce ? 0 : FLIP_HALF;

    for (let i = 0; i < COLS; i++) {
      setTimeout(() => {
        tiles[i].classList.add('flip');
        setTimeout(() => {
          tiles[i].classList.remove('filled');
          tiles[i].classList.add(colors[i]);
          tiles[i].textContent = shown[i];
        }, half);
      }, i * step);
    }

    setTimeout(() => {
      busy = false;
      releaseHeldUpdate();
      renderBoard();
      renderKeyboard();
      if (game.status === 'won') {
        toast(t().wins[game.guesses.length - 1], 1500);
        if (!reduce) rowEl(r).classList.add('bounce');
        setTimeout(showResult, 1300);
      } else if (game.status === 'lost') {
        toast(`${t().lost} ${displayOf(game.answer).toUpperCase()}`, 2200);
        setTimeout(showResult, 1600);
      }
    }, (COLS - 1) * step + half * 2 + 50);
  }

  // ---------------- toast ----------------
  let toastTimer;
  function toast(msg, ms = 1400) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), ms);
  }

  // ---------------- modais / modals ----------------
  const modalEl = $('modal');

  function openModal(title, html) {
    $('modal-title').textContent = title;
    $('modal-body').innerHTML = html;
    modalEl.hidden = false;
    const primary = modalEl.querySelector('.btn');
    (primary || $('modal-close')).focus();
  }

  function closeModal() {
    modalEl.hidden = true;
  }

  $('modal-close').addEventListener('click', closeModal);
  modalEl.addEventListener('click', (e) => { if (e.target === modalEl) closeModal(); });

  function showHelp() {
    const tt = t();
    openModal(tt.helpTitle, `${tt.help}
      <section class="update-box">
        <h3>${tt.updateSection}</h3>
        <p class="muted">${tt.updateInfo}</p>
        <div class="actions">
          <button class="btn ghost" id="act-update">${tt.checkUpdate}</button>
          <span class="muted">${tt.version} ${loadedVersion || '—'}</span>
        </div>
      </section>`);
    $('modal-close').focus();
    $('act-update').addEventListener('click', async (e) => {
      const b = e.currentTarget;
      b.disabled = true;
      b.textContent = tt.checking;
      const result = await checkUpdate();
      b.disabled = false;
      b.textContent = tt.checkUpdate;
      // 'found': a tela de atualização cobre, ou entra quando a linha atual estiver vazia
      // 'found': the update screen covers it, or comes in once the current row is empty
      toast({ latest: tt.updateLatest, found: tt.updateFound, failed: tt.updateFailed, off: tt.updateOff }[result], 2200);
    });
  }

  function statsHtml() {
    const s = loadStats(lang);
    const tt = t();
    const pct = s.played ? Math.round((s.wins / s.played) * 100) : 0;
    const max = Math.max(1, ...s.dist);
    const hitRow = game && game.status === 'won' ? game.guesses.length - 1 : -1;
    const bars = s.dist.map((n, i) => `
      <div class="dist-row"><span>${i + 1}</span>
        <div class="bar ${i === hitRow ? 'hit' : ''}" style="width:${Math.max(8, (n / max) * 100)}%">${n}</div>
      </div>`).join('');
    return `
      <div class="stats-grid">
        <div><b>${s.played}</b><span>${tt.played}</span></div>
        <div><b>${pct}</b><span>${tt.winPct}</span></div>
        <div><b>${s.streak}</b><span>${tt.streak}</span></div>
        <div><b>${s.best}</b><span>${tt.best}</span></div>
      </div>
      <h3>${tt.dist}</h3>
      <div class="dist">${bars}</div>
      <p class="muted">${tt.left(remaining().length)}</p>`;
  }

  function showStats() {
    const done = game && game.status !== 'playing';
    openModal(t().statsTitle, (done ? resultHtml() : '') + statsHtml() + (done ? actionsHtml() : ''));
    wireActions();
  }

  function showResult() {
    if (!game || game.status === 'playing' || !modalEl.hidden) return;
    openModal(t().statsTitle, resultHtml() + statsHtml() + actionsHtml());
    wireActions();
  }

  function showFinished() {
    const tt = t();
    openModal(tt.finishedTitle, `<p>${tt.finished(data().answers.length)}</p>${statsHtml()}
      <div class="actions"><button class="btn" id="act-restart">${tt.restart}</button></div>`);
    $('act-restart').addEventListener('click', () => {
      progress = { done: [], current: null };
      saveProgress();
      closeModal();
      loadGame();
      renderGame();
    });
  }

  function resultHtml() {
    const tt = t();
    const word = displayOf(game.answer);
    return game.status === 'won'
      ? `<p class="result">${tt.won} <b>${word}</b> ${tt.inTries(game.guesses.length)}.</p>`
      : `<p class="result">${tt.lost} <b>${word}</b>.</p>`;
  }

  function actionsHtml() {
    const tt = t();
    return `<div class="actions">
      <button class="btn" id="act-next">${tt.next}</button>
      <button class="btn ghost" id="act-share">${tt.share}</button>
    </div>`;
  }

  function wireActions() {
    const nx = $('act-next');
    if (nx) nx.addEventListener('click', nextWord);
    const sh = $('act-share');
    if (sh) sh.addEventListener('click', shareResult);
  }

  async function shareResult() {
    const emoji = { correct: '🟦', present: '🟧', absent: '⬛' };
    const score = game.status === 'won' ? game.guesses.length : 'X';
    const grid = game.guesses.map((g) => evaluate(g, game.answer).map((c) => emoji[c]).join('')).join('\n');
    const text = `PALAVRAS ${lang.toUpperCase()} ${score}/${ROWS}\n\n${grid}\n${location.origin + location.pathname}`;
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        toast(t().copied);
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      toast(t().copyFail);
    }
  }

  // ---------------- cabeçalho / header ----------------
  $('btn-home').addEventListener('click', (e) => { e.currentTarget.blur(); if (!busy) showHome(); });
  $('btn-help').addEventListener('click', (e) => { e.currentTarget.blur(); showHelp(); });
  $('btn-stats').addEventListener('click', (e) => { e.currentTarget.blur(); showStats(); });

  // ---------------- PWA ----------------
  // Mantém o app instalado na última versão publicada, como o scale-tracker e o price-tracker:
  // procura ao abrir e toda vez que o app volta do segundo plano (o iOS retoma o PWA em vez de
  // reabrir), nunca por timer. Versão nova mostra a tela "Atualizando o Palavras" e recarrega, exceto
  // com letras digitadas ou animação rodando: aí espera a linha esvaziar ou o app ir para o segundo
  // plano. O progresso já está no localStorage; o idioma aberto volta via sessionStorage.
  // Keeps the installed app on the latest deploy, like scale-tracker and price-tracker: checks on
  // open and every time the app comes back to the foreground (iOS resumes the PWA instead of
  // relaunching), never on a timer. A new version shows the "Updating Palavras" screen and reloads,
  // except with typed letters or an animation running: then it waits for the row to empty or for the
  // app to go to the background. Progress is already in localStorage; the open language comes back
  // via sessionStorage.
  const RESUME_KEY = 'palavras:resume';
  const UPDATE_SCREEN_MIN_MS = 1800; // a tela nunca só pisca / the screen never just flashes
  const swOn = 'serviceWorker' in navigator && location.protocol !== 'file:';
  let swReg = null;
  let loadedVersion = null; // versão que esta página roda / version this page runs
  let updatePending = false;
  let updating = false;
  let checkInFlight = null;

  const holdsUpdate = () => !gameEl.hidden && document.visibilityState === 'visible' && (busy || current.some((c) => c));

  // pergunta ao sw.js ('check' = hash da rede, 'version' = hash do cache)
  // asks sw.js ('check' = network hash, 'version' = cache hash)
  function askWorker(type) {
    return navigator.serviceWorker.ready.then((reg) => new Promise((resolve, reject) => {
      const ch = new MessageChannel();
      const timer = setTimeout(() => reject(new Error('timeout')), 15000);
      ch.port1.onmessage = (e) => {
        clearTimeout(timer);
        if (e.data && e.data.version) resolve(e.data.version); else reject(new Error('sw'));
      };
      (navigator.serviceWorker.controller || reg.active).postMessage({ type }, [ch.port2]);
    }));
  }

  // Uma verificação por vez: clicar no botão durante a verificação de abertura recebe o mesmo resultado.
  // One check at a time: a button click during the on-open check gets that check's result.
  function checkUpdate() {
    if (!swOn) return Promise.resolve('off');
    if (swReg) swReg.update().catch(() => {}); // o próprio sw.js / sw.js itself
    checkInFlight = checkInFlight || askWorker('check').then((v) => {
      if (!loadedVersion) { loadedVersion = v; return 'latest'; } // 1ª verificação = o que acabou de carregar
      if (v === loadedVersion) return 'latest';                 // first check = what just loaded
      requestUpdate();
      return 'found';
    }, () => 'failed').finally(() => { checkInFlight = null; });
    return checkInFlight;
  }

  function requestUpdate() {
    if (holdsUpdate()) updatePending = true; else applyUpdate();
  }

  function applyUpdate() {
    if (updating) return;
    updating = true;
    updatePending = false;
    try { if (!gameEl.hidden && lang) sessionStorage.setItem(RESUME_KEY, lang); } catch { /* sem storage / no storage */ }
    closeModal();
    $('updating-title').textContent = t().updating;
    $('updating-sub').textContent = t().updatingSub;
    $('updating').hidden = false;
    setTimeout(() => location.reload(), UPDATE_SCREEN_MIN_MS);
  }

  function releaseHeldUpdate() {
    if (updatePending && !holdsUpdate()) applyUpdate();
  }

  function startUpdates() {
    if (!swOn) return;
    const hadController = !!navigator.serviceWorker.controller; // 1ª instalação não recarrega / first install does not reload
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) requestUpdate(); });
    navigator.serviceWorker.register('sw.js').then((reg) => { swReg = reg; }).catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') checkUpdate();
      else if (updatePending) applyUpdate(); // ninguém olhando: o momento mais seguro / nobody looking: the safest moment
    });
    // a linha esvaziou ou a animação acabou: entra a atualização que estava esperando
    // the row emptied or the animation ended: the held update goes in
    kbEl.addEventListener('click', () => setTimeout(releaseHeldUpdate, 0));
    document.addEventListener('keyup', () => setTimeout(releaseHeldUpdate, 0));
    document.addEventListener('animationend', releaseHeldUpdate);
    checkUpdate().then((r) => {
      // offline na abertura: a página veio do cache / offline on open: the page came from the cache
      if (r === 'failed' && !loadedVersion) askWorker('version').then((v) => { loadedVersion = loadedVersion || v; }, () => {});
    });
  }

  startUpdates();

  let resume = null;
  try { resume = sessionStorage.getItem(RESUME_KEY); sessionStorage.removeItem(RESUME_KEY); } catch { /* sem storage / no storage */ }
  if (resume && I18N[resume]) startLang(resume); else showHome();
})();
