(function () {
  "use strict";

  const STORAGE_KEY = "spyMissionState.v1";

  function scoreGuess(solution, guess) {
    let positions = 0;
    const solutionRemainder = [];
    const guessRemainder = [];
    for (let i = 0; i < solution.length; i += 1) {
      if (solution[i] === guess[i]) positions += 1;
      else { solutionRemainder.push(solution[i]); guessRemainder.push(guess[i]); }
    }
    const counts = solutionRemainder.reduce((map, colour) => {
      map[colour] = (map[colour] || 0) + 1;
      return map;
    }, {});
    let signalsOnly = 0;
    guessRemainder.forEach((colour) => {
      if (counts[colour] > 0) { signalsOnly += 1; counts[colour] -= 1; }
    });
    return { signals: positions + signalsOnly, positions };
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { scoreGuess };
    return;
  }

  const config = window.gameConfig;
  const defaultState = { startedAt: null, guesses: [], hintsShown: 0, puzzleComplete: false, authenticated: false };
  let state = loadState();
  let selection = [];
  let timerId;
  let audioContext;
  let muted = false;
  const $ = (selector) => document.querySelector(selector);

  function loadState() {
    if (new URLSearchParams(location.search).get("reset") === "true") {
      localStorage.removeItem(STORAGE_KEY);
      history.replaceState({}, "", location.pathname);
    }
    try { return { ...defaultState, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") }; }
    catch (_) { return { ...defaultState }; }
  }
  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  function showScreen(id) {
    document.querySelectorAll(".screen").forEach((screen) => screen.classList.toggle("active", screen.id === id));
    window.scrollTo(0, 0);
  }
  function tone(frequency, duration, type = "sine", delay = 0) {
    if (muted || !audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type; oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.08, audioContext.currentTime + delay + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + delay + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(audioContext.currentTime + delay); oscillator.stop(audioContext.currentTime + delay + duration + 0.02);
  }
  function sound(name) {
    const notes = { tap: [[560,.05]], send: [[420,.08],[620,.12,.09]], fail: [[190,.16]], success: [[420,.1],[620,.12,.1],[880,.2,.22]], granted: [[520,.12],[720,.12,.12],[1040,.35,.24]] };
    (notes[name] || []).forEach(([f,d,delay]) => tone(f,d,"sine",delay || 0));
  }

  function createPeg(colourId, label, isSlot = false) {
    const colour = config.availableColours.find((item) => item.id === colourId);
    const el = document.createElement(isSlot ? "div" : "span");
    el.className = "peg" + (colour ? " filled" : " empty");
    if (colour) { el.style.setProperty("--peg", colour.hex); el.setAttribute("aria-label", colour.label); }
    else el.setAttribute("aria-label", label || "Empty slot");
    return el;
  }
  function renderSelection() {
    const holder = $("#current-sequence"); holder.innerHTML = "";
    for (let i = 0; i < config.sequenceLength; i += 1) holder.append(createPeg(selection[i], `Empty slot ${i + 1}`, true));
    $("#transmit-button").disabled = selection.length !== config.sequenceLength;
    document.querySelectorAll(".colour-button").forEach((button) => {
      button.disabled = !config.allowRepeatedColours && selection.includes(button.dataset.colour);
    });
  }
  function renderAttempts() {
    const list = $("#attempts-list"); list.innerHTML = "";
    if (!state.guesses.length) list.innerHTML = '<p class="empty-state">NO TRANSMISSIONS RECORDED</p>';
    [...state.guesses].reverse().forEach((attempt, reverseIndex) => {
      const row = document.createElement("div"); row.className = "attempt-row";
      const pegs = document.createElement("div"); pegs.className = "attempt-pegs";
      attempt.guess.forEach((id) => pegs.append(createPeg(id)));
      const result = document.createElement("div"); result.className = "attempt-result";
      result.innerHTML = `<span>SIGNAL <strong>${attempt.score.signals}</strong></span><span>POSITION <strong>${attempt.score.positions}</strong></span>`;
      const number = document.createElement("span"); number.className = "attempt-number"; number.textContent = `#${state.guesses.length - reverseIndex}`;
      row.append(number, pegs, result); list.append(row);
    });
    $("#attempt-count").textContent = `${state.guesses.length} ATTEMPT${state.guesses.length === 1 ? "" : "S"}`;
  }
  function renderHints() {
    const holder = $("#hints-list"); holder.innerHTML = "";
    config.hints.slice(0, state.hintsShown).forEach((hint, i) => {
      const p = document.createElement("p"); p.textContent = `INTEL ${String(i + 1).padStart(2,"0")}: ${hint}`; holder.append(p);
    });
    $("#hint-button").disabled = state.hintsShown >= config.hints.length;
    if ($("#hint-button").disabled) $("#hint-button").textContent = "ALL INTEL RECEIVED";
  }
  function updateTimer() {
    if (!state.startedAt) return;
    const total = config.timerMinutes * 60;
    const remaining = Math.max(0, total - Math.floor((Date.now() - state.startedAt) / 1000));
    const hours = String(Math.floor(remaining / 3600)).padStart(2,"0");
    const minutes = String(Math.floor((remaining % 3600) / 60)).padStart(2,"0");
    const seconds = String(remaining % 60).padStart(2,"0");
    $("#timer").textContent = `${hours}:${minutes}:${seconds}`;
    if (!remaining) { $("#timer-warning").hidden = false; $("#threat-level").textContent = "CRITICAL"; document.body.classList.add("expired"); }
  }
  function startTimer() { updateTimer(); clearInterval(timerId); timerId = setInterval(updateTimer, 1000); }

  function beginMission() {
    audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
    sound("success");
    if (!state.startedAt) { state.startedAt = Date.now(); save(); }
    showScreen("puzzle-screen"); startTimer();
  }
  function completePuzzle() {
    state.puzzleComplete = true; save(); sound("success");
    document.body.classList.add("success-flash");
    $("#guess-feedback").textContent = "SEQUENCE ACCEPTED — DECRYPTING...";
    $("#transmit-button").disabled = true;
    setTimeout(() => { document.body.classList.remove("success-flash"); showScreen("auth-screen"); $("#auth-answer").focus(); }, 1600);
  }
  function transmit() {
    if (selection.length !== config.sequenceLength || state.puzzleComplete) return;
    const score = scoreGuess(config.colourSequence, selection);
    state.guesses.push({ guess: [...selection], score }); save(); renderAttempts(); sound("send");
    if (score.positions === config.sequenceLength) completePuzzle();
    else { $("#guess-feedback").textContent = `SIGNAL MATCH: ${score.signals}  //  POSITION MATCH: ${score.positions}`; selection = []; renderSelection(); }
  }
  function authenticate(event) {
    event.preventDefault();
    const normalized = $("#auth-answer").value.trim().toLocaleLowerCase();
    const accepted = config.authenticationAnswers.some((answer) => answer.trim().toLocaleLowerCase() === normalized);
    if (!accepted) { sound("fail"); $("#auth-feedback").textContent = config.copy.wrongAnswer; $("#auth-answer").select(); return; }
    state.authenticated = true; save(); sound("granted"); revealReward();
  }
  function revealReward() {
    showScreen("reward-screen");
    const holder = $("#unlock-code"); holder.innerHTML = "";
    config.unlockCode.forEach((digit, index) => {
      const span = document.createElement("span"); span.textContent = "•"; holder.append(span);
      setTimeout(() => { span.textContent = digit; span.classList.add("resolved"); }, 250 + index * 180);
    });
  }
  function init() {
    $("#agent-name").textContent = config.agentName; $("#mission-title").textContent = config.missionTitle;
    $("#mission-intro").textContent = config.copy.intro; $("#puzzle-instructions").textContent = config.copy.puzzleInstructions;
    $("#auth-question").textContent = config.authenticationQuestion; $("#reward-message").textContent = config.copy.reward;
    $("#channel-label").textContent = config.copy.channelLabel;
    config.availableColours.forEach((colour) => {
      const button = document.createElement("button"); button.type = "button"; button.className = "colour-button";
      button.dataset.colour = colour.id; button.style.setProperty("--peg", colour.hex);
      button.innerHTML = `<span class="swatch"></span><span>${colour.label}</span>`;
      button.addEventListener("click", () => { if (selection.length < config.sequenceLength) { selection.push(colour.id); sound("tap"); renderSelection(); } });
      $("#colour-controls").append(button);
    });
    $("#begin-button").addEventListener("click", beginMission);
    $("#clear-button").addEventListener("click", () => { selection = []; renderSelection(); });
    $("#transmit-button").addEventListener("click", transmit);
    $("#hint-button").addEventListener("click", () => { if (state.hintsShown < config.hints.length) { state.hintsShown += 1; save(); renderHints(); sound("tap"); } });
    $("#auth-form").addEventListener("submit", authenticate);
    $("#audio-toggle").addEventListener("click", () => { muted = !muted; $("#audio-toggle").textContent = `SOUND: ${muted ? "OFF" : "ON"}`; $("#audio-toggle").setAttribute("aria-pressed", String(muted)); if (!muted && audioContext) sound("tap"); });
    renderSelection(); renderAttempts(); renderHints();
    if (state.authenticated) revealReward();
    else if (state.puzzleComplete) showScreen("auth-screen");
    else if (state.startedAt) { showScreen("puzzle-screen"); startTimer(); }
  }
  init();
}());
