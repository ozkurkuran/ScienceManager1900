import { admit, SILENT, type Cue, type Played } from "./soundRules";

/**
 * Small synthesised effects (WebAudio only, no files). Nothing exists before
 * the first gesture, nothing plays in a hidden tab, and missing or refused
 * audio is silence, never an error.
 */
export type { Cue };
type Settings = { on: boolean; volume: number; room: boolean };

let settings: Settings = { on: false, volume: 0, room: false };
let ctx: AudioContext | undefined;
let master: GainNode | undefined;
let ambience: AudioScheduledSourceNode | undefined;
let noise: AudioBuffer | undefined;
let played: Played = SILENT;

type Tone = { at: number; hz: number; to?: number; length: number; gain: number; type?: OscillatorType };
type Hiss = { at: number; length: number; gain: number; hz: number; q: number };
type Score = { tones?: Tone[]; hiss?: Hiss[] };

const chord = (notes: number[], gap: number, length: number, gain: number): Tone[] =>
  notes.map((hz, i) => ({ at: i * gap, hz, length, gain, type: "triangle" }));

const SCORES: Record<Cue, Score> = {
  // A clock's escapement.
  week: { hiss: [{ at: 0, length: 0.03, gain: 0.35, hz: 2600, q: 6 }], tones: [{ at: 0, hz: 900, to: 620, length: 0.035, gain: 0.07 }] },
  // A sheet turned, then two strokes of a pen.
  submit: {
    hiss: [
      { at: 0, length: 0.2, gain: 0.3, hz: 1700, q: 0.8 },
      { at: 0.26, length: 0.07, gain: 0.24, hz: 4200, q: 3 },
      { at: 0.37, length: 0.12, gain: 0.24, hz: 3600, q: 3 },
    ],
  },
  accepted: { tones: chord([523.3, 659.3, 784], 0.1, 0.7, 0.16) },
  rejected: { tones: [{ at: 0, hz: 233, to: 208, length: 0.35, gain: 0.16, type: "triangle" }, { at: 0.2, hz: 196, to: 175, length: 0.5, gain: 0.14, type: "triangle" }] },
  // Paper through the slot and a small bell at the door.
  letter: { hiss: [{ at: 0, length: 0.12, gain: 0.24, hz: 1300, q: 1 }], tones: [{ at: 0.14, hz: 1568, length: 0.5, gain: 0.07 }, { at: 0.14, hz: 2352, length: 0.3, gain: 0.03 }] },
  prize: { tones: [...chord([392, 523.3, 659.3], 0.14, 0.22, 0.15), ...[523.3, 659.3, 784, 1046.5].map((hz): Tone => ({ at: 0.46, hz, length: 1.1, gain: 0.1, type: "triangle" }))] },
  warning: { tones: [{ at: 0, hz: 330, length: 0.16, gain: 0.15, type: "triangle" }, { at: 0.22, hz: 330, length: 0.26, gain: 0.15, type: "triangle" }] },
};

function noiseBuffer(c: AudioContext) {
  if (noise) return noise;
  noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}
const loudness = () => (settings.volume / 100) ** 1.5;

function envelope(c: AudioContext, start: number, length: number, gain: number) {
  const node = c.createGain();
  node.gain.setValueAtTime(0.0001, start);
  node.gain.exponentialRampToValueAtTime(gain, start + 0.008);
  node.gain.exponentialRampToValueAtTime(0.0001, start + length);
  node.connect(master!);
  return node;
}

function perform(c: AudioContext, { tones = [], hiss = [] }: Score) {
  const now = c.currentTime + 0.01;
  for (const t of tones) {
    const osc = c.createOscillator();
    osc.type = t.type ?? "sine";
    osc.frequency.setValueAtTime(t.hz, now + t.at);
    if (t.to) osc.frequency.exponentialRampToValueAtTime(t.to, now + t.at + t.length);
    osc.connect(envelope(c, now + t.at, t.length, t.gain));
    osc.start(now + t.at);
    osc.stop(now + t.at + t.length + 0.05);
  }
  for (const h of hiss) {
    const source = c.createBufferSource();
    source.buffer = noiseBuffer(c);
    const filter = c.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = h.hz;
    filter.Q.value = h.q;
    source.connect(filter);
    filter.connect(envelope(c, now + h.at, h.length, h.gain));
    source.start(now + h.at, h.at);
    source.stop(now + h.at + h.length + 0.05);
  }
}

/** Low, slow room tone; far below the effects. */
function startRoom(c: AudioContext) {
  const source = c.createBufferSource();
  source.buffer = noiseBuffer(c);
  source.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 240;
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.09, c.currentTime + 2);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(master!);
  source.start();
  return source;
}

const audible = () => document.visibilityState === "visible" && settings.volume > 0 && (settings.on || settings.room);

/** Brings the audio graph in line with the settings and the tab. */
function refresh() {
  if (!ctx || !master) return;
  try {
    master.gain.value = loudness();
    const wantsRoom = audible() && settings.room;
    if (wantsRoom && !ambience) ambience = startRoom(ctx);
    if (!wantsRoom && ambience) {
      ambience.stop();
      ambience = undefined;
    }
    const change = audible() ? ctx.resume() : ctx.suspend();
    change.catch(() => {});
  } catch {
    /* no audio device */
  }
}

export function configureSound(next: Settings) {
  settings = next;
  // Turning sound on is itself a gesture; before any gesture browsers refuse audio.
  if (navigator.userActivation?.hasBeenActive) unlock();
  else refresh();
}

function unlock() {
  if (!ctx && audible())
    try {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.connect(ctx.destination);
    } catch {
      ctx = undefined;
    }
  refresh();
}

/** Starts listening for the first gesture; returns the clean-up. */
export function listenForGesture(): () => void {
  const events = ["pointerdown", "keydown"] as const;
  for (const name of events) window.addEventListener(name, unlock, { capture: true, passive: true });
  document.addEventListener("visibilitychange", refresh);
  return () => {
    for (const name of events) window.removeEventListener(name, unlock, { capture: true });
    document.removeEventListener("visibilitychange", refresh);
  };
}

/** Plays one effect if sounds are on. Safe to call from any feature at any time. */
export function playCue(name: Cue): void {
  if (!settings.on || !audible() || !ctx || !master) return;
  const next = admit(played, name, performance.now());
  if (!next) return;
  played = next;
  // Lets browser tests hear what was played.
  window.dispatchEvent(new CustomEvent("sm1900:cue", { detail: name }));
  try {
    perform(ctx, SCORES[name]);
  } catch {
    /* a lost audio device must not stop the game */
  }
}
