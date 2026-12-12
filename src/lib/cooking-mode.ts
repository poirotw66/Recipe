import { cooking } from "../i18n/cooking";
import { trackRecipe } from "./engagement";
import { checkTimes, clockText, readDuration, remainingSeconds } from "./cook-timer.js";

type Timer = { index: number; end: number | null; left: number };

export function initCookingMode() {
  const dialog = document.querySelector<HTMLDialogElement>(".cook-mode");
  if (!dialog?.showModal) return;
  const c = cooking[dialog.dataset.locale as keyof typeof cooking];
  function durations(text: string) {
    // Normalize translated units before using the same conservative range parser.
    if (dialog?.dataset.locale === "zh-TW") return checkTimes(text);
    if (/less than|shorter|within|refrigerat|冷蔵|以内|短く|냉장|이내|짧게/i.test(text)) return [];
    return checkTimes(text
      .replace(/(\d)\s+to\s+(?=\d)/gi, "$1–")
      .replace(/\b(?:hours?|hrs?)\b|時間|시간/gi, "小時")
      .replace(/\b(?:minutes?|mins?)\b|分間?|분/gi, "分鐘")
      .replace(/\b(?:seconds?|secs?)\b|秒間?|초/gi, "秒"));
  }
  const get = <T extends HTMLElement = HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const launch = document.querySelector<HTMLElement>(".cook-launch")!;
  const dock = document.querySelector<HTMLButtonElement>(".timer-dock")!;
  const steps = [...document.querySelectorAll<HTMLElement>(".cook-progress ol li")].map(row => ({
    row, text: row.querySelector("label span")!.textContent!,
    box: row.querySelector<HTMLInputElement>("input")!
  }));
  const progress = get<HTMLProgressElement>("progress");
  const check = get<HTMLButtonElement>("[data-check]");
  const prev = get<HTMLButtonElement>("[data-prev]");
  const next = get<HTMLButtonElement>("[data-next]");
  const [minutes, seconds] = dialog.querySelectorAll<HTMLInputElement>(".timer-panel input");
  const pause = get<HTMLButtonElement>("[data-pause]");
  const status = get("[data-status]");
  const presets = get("[data-presets]");
  let current = 0;
  let timer: Timer | undefined;
  let interval: number | undefined;
  let audio: AudioContext | undefined;

  function chime() {
    if (!audio || audio.state !== "running") return;
    for (const delay of [0, .35, .7]) {
      const start = audio.currentTime + delay;
      const osc = audio.createOscillator();
      const volume = audio.createGain();
      osc.frequency.value = 784;
      volume.gain.setValueAtTime(0.12, start);
      volume.gain.exponentialRampToValueAtTime(.001, start + .3);
      osc.connect(volume).connect(audio.destination);
      osc.start(start);
      osc.stop(start + .31);
    }
  }

  function setFields(value: number) {
    minutes.value = String(Math.floor(value / 60));
    seconds.value = String(value % 60).padStart(2, "0");
    if (!timer) status.textContent = "";
  }

  function tick() {
    if (!timer) return;
    const left = remainingSeconds(timer, Date.now());
    if (left === 0 && timer.end !== null) {
      window.clearInterval(interval);
      timer.end = null;
      timer.left = 0;
      pause.hidden = true;
      status.textContent = c.alert;
      chime();
    }
    const text = clockText(left);
    const clock = get('[role="timer"]');
    if (clock.textContent !== text) clock.textContent = text;
    dock.toggleAttribute("data-done", !left);
    dock.textContent = c.step + " " + (timer.index + 1) + " · " +
      (left ? (timer.end === null ? c.paused + " " : "") + text : c.alert);
  }

  function displayTimer() {
    get("[data-setup]").hidden = !!timer;
    get("[data-active]").hidden = !timer;
    dock.hidden = !timer || dialog!.open;
    get("[data-stage]").textContent = timer ? c.step + " " + (timer.index + 1) + " · " + c.timer : c.timer;
    pause.hidden = !timer?.left;
    pause.textContent = timer?.end === null ? c.resume : c.pause;
    status.textContent = !timer ? "" : !timer.left ? c.alert : timer.end === null ? c.paused : "";
    tick();
  }

  function run() {
    if (!timer) return;
    try {
      audio ??= new AudioContext();
      void audio.resume().catch(() => {});
    } catch { /* The on-screen reminder works without audio. */ }
    timer.end = Date.now() + timer.left * 1000;
    window.clearInterval(interval);
    interval = window.setInterval(tick, 250);
    displayTimer();
  }
  get("[data-start]").onclick = () => {
    const left = readDuration(minutes.value.trim(), seconds.value.trim());
    if (!left) {
      status.textContent = c.invalid;
      return;
    }
    timer = { index: current, left, end: null };
    trackRecipe("timer_start");
    run();
  };
  pause.onclick = () => {
    tick();
    if (!timer?.left) return;
    if (timer.end === null) return run();
    timer.left = remainingSeconds(timer, Date.now());
    timer.end = null;
    window.clearInterval(interval);
    displayTimer();
  };
  get("[data-reset]").onclick = () => {
    window.clearInterval(interval);
    timer = undefined;
    displayTimer();
  };
  document.addEventListener("visibilitychange", tick);

  let reported = false;
  function updateChecks() {
    const done = steps.filter(step => step.box.checked).length;
    if (!reported && dialog?.open && done === steps.length) {
      reported = true;
      trackRecipe("cook_complete");
    }
    progress.max = steps.length;
    progress.value = done;
    get("[data-completed]").textContent = c.done + " " + done + "/" + steps.length;
    get(".finish").hidden = done !== steps.length;
    const checked = steps[current].box.checked;
    check.setAttribute("aria-pressed", String(checked));
    check.textContent = checked ? c.undo : c.check;
  }

  function showStep(index: number) {
    current = index;
    const step = steps[index];
    get("[data-index]").textContent = c.step + " " + (index + 1) + " / " + steps.length;
    const scene = step.row.querySelector(".step-scene")!.cloneNode(true) as HTMLElement;
    scene.querySelectorAll("img").forEach(img => { img.loading = "eager"; });
    get("[data-scene]").replaceChildren(scene);
    get("[data-instruction]").replaceChildren(...Array.from(
      step.row.querySelector("label span")!.childNodes, node => node.cloneNode(true)
    ));
    prev.disabled = !index;
    next.textContent = index === steps.length - 1 ? c.back : c.next;
    updateChecks();
    const choices = durations(step.text);
    presets.replaceChildren();
    for (const value of choices) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = clockText(value);
      button.onclick = () => setFields(value);
      presets.append(button);
    }
    setFields(choices[0] || 0);
    displayTimer();
    get(".mode-content").scrollTop = 0;
  }

  function open(index: number) {
    const list = get("[data-ingredients] ul");
    const size = document.querySelector("#ingredients output")?.textContent;
    get("[data-ingredients] summary").textContent = c.amounts + (size ? " · " + size : "");
    list.replaceChildren();
    for (const item of document.querySelectorAll<HTMLElement>("#ingredients [data-amount]")) {
      const row = document.createElement("li");
      const value = document.createElement("strong");
      value.textContent = item.textContent;
      const icon = item.closest("li")?.querySelector("img");
      if (icon) row.append(icon.cloneNode(true));
      row.append(item.dataset.name!, value);
      list.append(row);
    }
    dialog!.showModal();
    trackRecipe("cook_open");
    showStep(index);
  }
  check.onclick = () => {
    steps[current].box.click();
    updateChecks();
    if (!get(".finish").hidden) get(".mode-content").scrollTop = 0;
  };
  get("[data-close]").onclick = () => dialog.close();
  dialog.onclose = displayTimer;
  prev.onclick = () => showStep(current - 1);
  next.onclick = () => current === steps.length - 1 ? dialog.close() : showStep(current + 1);
  dock.onclick = () => open(timer?.index ?? current);
  launch.querySelector("button")!.onclick = () => {
    const undone = steps.findIndex(step => !step.box.checked);
    open(timer?.index ?? Math.max(0, undone));
  };
  const remedy = document.querySelector("#rescue .remedy");
  if (remedy) get("[data-help] div").append(remedy.cloneNode(true));
  steps.forEach(({ row, text }, index) => {
    const card = row.querySelector<HTMLButtonElement>(".step-open")!;
    card.disabled = false;
    card.onclick = () => open(index);
    const time = durations(text)[0];
    if (!time) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "time-check";
    button.textContent = c.timer + " " + clockText(time);
    button.setAttribute("aria-label", c.step + " " + (index + 1) + " " + c.timer);
    button.onclick = () => open(index);
    row.append(button);
  });
  launch.hidden = false;
}
