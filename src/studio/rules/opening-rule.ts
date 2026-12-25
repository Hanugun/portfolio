// Plays one sale on the shop's counter, with the rule and without it.
import type { Scene } from '../../lab/story';
import type { ShortBeat, ShortStory } from './scene';

const root = document.querySelector<HTMLElement>('[data-opening-rule]');
if (root) start(root);

function start(root: HTMLElement) {
  const find = <T extends Element = HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const words = JSON.parse(root.dataset.words!) as Record<string, string>;
  const runs = JSON.parse(root.dataset.runs!) as Record<'good' | 'bad', ShortStory>;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  const [button, pen, step, end, endTitle, endText, more, replay, slip, rows, phoneState, owes, sold, booked] =
    ['pen', 'pen-drawing', 'step', 'end', 'end-title', 'end-text', 'end-more', 'replay', 'slip', 'rows', 'phone-state', 'owes', 'sold', 'booked'].map(name => find(name));
  const row = rows.firstElementChild!;
  const cable = root.querySelector<HTMLElement>('.shop-cable')!;

  let run = 0; // a new run makes every earlier one stop
  let playing = false;
  let crossed = false;
  const wait = (ms: number) => new Promise(done => setTimeout(done, ms));

  function show({ rows: written, owes: debts }: Scene) {
    while (rows.childElementCount > written.length) rows.lastElementChild!.remove();
    while (rows.childElementCount < written.length) {
      const next = row.cloneNode(true) as HTMLElement;
      next.classList.add('is-new');
      rows.append(next);
    }
    owes.textContent = String(debts[0]);
    booked.textContent = String(written.length);
    root.classList.toggle('is-twice', written.length > 1);
  }
  function phoneSays(text: string, kind: string) {
    phoneState.textContent = text;
    phoneState.dataset.kind = kind;
  }
  /** A paper slip travels along the cable. A lost one falls off halfway. */
  async function travel({ mail }: ShortBeat) {
    if (!mail) return;
    const back = mail === 'answered' || mail === 'answer lost';
    slip.textContent = back ? words.answer : words.key;
    slip.classList.toggle('is-answer', back);
    slip.hidden = false;
    const way = cable.clientWidth - slip.offsetWidth;
    const [from, to] = back ? [way, 0] : [0, way];
    const lost = mail === 'answer lost';
    const options = { duration: 620, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' } as const;
    await slip.animate(lost
      ? [{ translate: `${from}px 0` }, { translate: `${way / 2}px 0`, rotate: '0deg', opacity: 1, offset: .5 }, { translate: `${way / 2 - 6}px 74px`, rotate: '-24deg', opacity: 0 }]
      : [{ translate: `${from}px 0` }, { translate: `${to}px 0` }], lost ? { ...options, duration: 950 } : options).finished;
    slip.hidden = true;
  }

  function finish(story: ShortStory) {
    const last = story.beats.at(-1)!.after;
    show(last);
    root.classList.add('is-sold');
    phoneSays(words.recorded, 'recorded');
    sold.textContent = '1';
    slip.hidden = true;
    step.textContent = '';
    end.hidden = false;
    endTitle.textContent = story.title;
    endText.textContent = story.text;
    more.hidden = story.good;
    root.dataset.state = story.good ? 'good' : 'bad';
    replay.textContent = words.again;
    playing = false;
  }

  /** The pen goes over both lines of code, and each stroke appears behind its point. */
  async function strike() {
    // The narrowest screens have no room for the pen: there the strokes draw themselves.
    if (!pen.offsetParent) return wait(850);
    const box = pen.offsetParent.getBoundingClientRect(), rest = { x: pen.offsetLeft, y: pen.offsetTop + pen.offsetHeight / 2 };
    const at = (x: number, y: number, offset: number) => ({ translate: `${x - rest.x}px ${y - rest.y}px`, rotate: '-38deg', offset });
    const lines = [...root.querySelectorAll('.code-line')].map(line => line.getBoundingClientRect());
    const [one, two] = lines.map(line => ({ left: line.left - box.left, right: line.right - box.left, y: (line.top + line.bottom) / 2 - box.top }));
    await pen.animate([
      { translate: '0 0', offset: 0 }, at(one.left, one.y, .2), at(one.right, one.y, .47), at(two.left, two.y, .6), at(two.right, two.y, .82), { translate: '0 0', offset: 1 },
    ], { duration: 1000, easing: 'linear' }).finished;
  }

  /** Plays a run from its start, or from a later sentence. */
  async function play(name: 'good' | 'bad', pace = 24, from = 0) {
    const story = runs[name], mine = ++run, gone = () => mine !== run;
    if (calm.matches) return finish(story);
    playing = true;
    replay.textContent = words.stop;
    root.dataset.state = 'playing';
    root.classList.toggle('is-sold', from > 0);
    end.hidden = more.hidden = slip.hidden = true;
    show(from ? story.beats[from - 1].after : story.start);
    sold.textContent = from ? '1' : '0';
    if (!from) phoneSays(words.ready, 'ready');
    else if (story.beats[from].mail === 'answer lost') phoneSays(words.sending, 'sending');
    else phoneSays(words.waiting, 'waiting');
    await wait(from ? 120 : 260);
    for (const beat of story.beats.slice(from)) {
      if (gone()) return;
      step.textContent = beat.text;
      if (beat.lane === 'phone' && beat.mail === 'sent') {
        if (!root.classList.contains('is-sold')) {
          root.classList.add('is-sold');
          sold.textContent = '1';
          phoneSays(words.sold, 'sold');
          await wait(420);
          if (gone()) return;
        }
        phoneSays(words.sending, 'sending');
      }
      await travel(beat);
      if (gone()) return;
      show(beat.after);
      if (beat.mail === 'answer lost') phoneSays(words.waiting, 'waiting');
      if (beat.mail === 'answered') phoneSays(words.recorded, 'recorded');
      // Long enough to read the sentence, less the time the paper slip took.
      await wait(Math.max(beat.mail === 'sent' ? 200 : from ? 350 : 600, beat.text.length * (document.documentElement.lang === 'ko' ? 1.9 : 1) * pace - (beat.mail ? 620 : 0)));
    }
    if (!gone()) finish(story);
  }

  async function cross(out: boolean, pace?: number, from?: number) {
    run++;
    crossed = out;
    root.classList.toggle('is-crossed', out);
    button.setAttribute('aria-pressed', String(out));
    button.textContent = out ? words.back : words.cross;
    const mine = run;
    if (!calm.matches) await (out ? strike() : wait(300));
    if (mine === run) await play(out ? 'bad' : 'good', pace, from);
  }

  let touched = false;
  button.addEventListener('click', () => { touched = true; void cross(!crossed); });
  replay.addEventListener('click', () => {
    touched = true;
    if (playing) { run++; finish(runs[crossed ? 'bad' : 'good']); } else void play(crossed ? 'bad' : 'good');
  });

  // It plays once by itself: the pen crosses the rule out and the book goes wrong, then the rule comes back
  // and the book is right again. It begins where the answer gets lost, because few visitors wait for a quiet start.
  // A visitor who presses anything takes over and sees the whole day.
  if (calm.matches) return;
  const lost = (name: 'good' | 'bad') => runs[name].beats.findIndex(beat => beat.mail === 'answer lost');
  // The sentences explain the pictures, so nothing moves before they can be read.
  const said = root.querySelector('.shop-said')!;
  const onScreen = () => { const box = said.getBoundingClientRect(); return box.top >= 0 && box.bottom <= innerHeight && !document.hidden; };
  const visible = async () => { while (!onScreen() && !touched) await wait(250); };
  void (async () => {
    await wait(500);
    await visible();
    if (touched) return;
    await cross(true, 28, lost('bad'));
    if (touched) return;
    await wait(3800);
    await visible();
    if (!touched) await cross(false, 24, lost('good') + 1);
  })();
}
