type Task = { id: string; stages: readonly { screen: string }[] };
type Captures = { steps: readonly { id: string }[] };

/** Each task remembers its own place; reaching the end never starts another. */
export function createJourneyState<K extends string, T extends Task>(tasks: Record<K, readonly T[]>, captures: Record<K, Captures>) {
  const keys = Object.keys(tasks) as K[];
  const selected = {} as Record<K, string>;
  const positions = {} as Record<K, Record<string, number>>;
  for (const key of keys) {
    const list = tasks[key], ids = list.map(task => task.id);
    if (!list.length || new Set(ids).size !== ids.length) throw new Error(`Invalid tasks: ${key}`);
    const screens = new Set(captures[key].steps.map(screen => screen.id));
    for (const task of list) {
      if (!task.stages.length || task.stages.some(stage => !screens.has(stage.screen))) throw new Error(`Missing task capture: ${key}/${task.id}`);
      if (new Set(task.stages.map(stage => stage.screen)).size !== task.stages.length) throw new Error(`Repeated task stage: ${key}/${task.id}`);
    }
    selected[key] = list[0].id;
    positions[key] = Object.fromEntries(list.map(task => [task.id, 0]));
  }
  function view(key: K) {
    const journey = tasks[key].find(task => task.id === selected[key])!;
    const index = positions[key][journey.id];
    const following = tasks[key].length > 1 ? tasks[key][(tasks[key].indexOf(journey) + 1) % tasks[key].length] : undefined;
    return { journey, index, stage: journey.stages[index], previous: journey.stages[index-1], next: journey.stages[index+1], following };
  }
  return {
    view,
    advanceTask(key: K) {
      const following = view(key).following;
      if (!following) return false;
      selected[key] = following.id;
      positions[key][following.id] = 0;
      return true;
    },
    choose(key: K, id: string) {
      if (!tasks[key].some(task => task.id === id)) return false;
      selected[key] = id;
      return true;
    },
    select(key: K, screen: string) {
      const current = view(key).journey;
      const journey = current.stages.some(stage => stage.screen === screen) ? current : tasks[key].find(task => task.stages.some(stage => stage.screen === screen));
      if (!journey) return false;
      selected[key] = journey.id;
      positions[key][journey.id] = journey.stages.findIndex(stage => stage.screen === screen);
      return true;
    },
    reset(key: K) { positions[key][selected[key]] = 0; },
  };
}
