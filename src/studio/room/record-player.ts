// A record that is played, not downloaded: four soft chords and a quiet bass, made in the browser.
const chords = [[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 66], [48, 52, 55, 59]];
const CHORD = 3.8;

export function recordPlayer(changed: (playing: boolean) => void, failed: () => void) {
  let audio: AudioContext | undefined, volume: GainNode, soft: BiquadFilterNode;
  let wanted = false, timer = 0, chord = 0, next = 0;
  const sounding = new Set<OscillatorNode>();

  function build() {
    audio = new AudioContext();
    volume = new GainNode(audio, { gain: 0 });
    volume.connect(audio.destination);
    soft = new BiquadFilterNode(audio, { type: 'lowpass', frequency: 850, Q: .45 });
    soft.connect(volume);
    const delay = new DelayNode(audio, { delayTime: .28 }), echo = new GainNode(audio, { gain: .16 }), again = new GainNode(audio, { gain: .2 });
    soft.connect(delay).connect(echo).connect(volume);
    delay.connect(again).connect(delay);
  }

  function tone(note: number, at: number, seconds: number, bass = false) {
    const wave = new OscillatorNode(audio!, { type: bass ? 'sine' : 'triangle', frequency: 440 * 2 ** ((note - 69) / 12), detune: bass ? 0 : (note % 3 - 1) * 3 });
    const shape = new GainNode(audio!, { gain: 0 });
    shape.gain.setValueAtTime(0, at);
    shape.gain.linearRampToValueAtTime(bass ? .035 : .018, at + .35);
    shape.gain.exponentialRampToValueAtTime(.0001, at + seconds);
    wave.connect(shape).connect(soft);
    sounding.add(wave);
    wave.onended = () => sounding.delete(wave);
    wave.start(at);
    wave.stop(at + seconds + .05);
  }

  function keepPlaying() {
    while (next < audio!.currentTime + .5) {
      const notes = chords[chord++ % chords.length];
      notes.forEach((note, i) => tone(note, next + i * .12, 4.1));
      tone(notes[0] - 12, next, 3.4, true);
      next += CHORD;
    }
  }

  function stop() {
    if (!wanted) return;
    wanted = false;
    clearInterval(timer);
    changed(false);
    if (!audio) return;
    volume.gain.cancelScheduledValues(audio.currentTime);
    volume.gain.setTargetAtTime(0, audio.currentTime, .025);
    for (const wave of sounding) wave.stop(audio.currentTime + .1);
  }

  async function toggle() {
    if (wanted) return stop();
    wanted = true;
    try {
      if (!audio) build();
      await audio!.resume();
      if (!wanted) return;
      volume.gain.cancelScheduledValues(audio!.currentTime);
      volume.gain.setTargetAtTime(.6, audio!.currentTime, .12);
      next = audio!.currentTime + .06;
      keepPlaying();
      clearInterval(timer);
      timer = window.setInterval(keepPlaying, 250);
      changed(true);
    } catch {
      wanted = false;
      changed(false);
      failed();
    }
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  addEventListener('pagehide', stop);
  return { toggle };
}
