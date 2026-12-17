type Flow = {
  steps: readonly { id: string; next?: string }[];
  screenLinks?: Record<string, readonly { target: string }[]>;
};

export function createWorkflowState<K extends string>(flows: Record<K, Flow>) {
  const keys = Object.keys(flows) as K[];
  for (const key of keys) {
    const ids = flows[key].steps.map(step => step.id);
    if (!ids.length || new Set(ids).size !== ids.length) throw new Error(`Invalid workflow: ${key}`);
    if (flows[key].steps.some(step => step.next && !ids.includes(step.next))) throw new Error(`Broken workflow link: ${key}`);
    for (const [source,links] of Object.entries(flows[key].screenLinks??{})) {
      if (!ids.includes(source)||links.some(link=>!ids.includes(link.target))) throw new Error(`Broken screen link: ${key}`);
    }
  }
  const current = Object.fromEntries(keys.map(key => [key, flows[key].steps[0].id])) as Record<K, string>;
  return {
    current,
    select(key: K, id: string) {
      if (!flows[key].steps.some(step => step.id === id)) return false;
      current[key] = id;
      return true;
    },
    reset(key: K) { current[key] = flows[key].steps[0].id; },
  };
}

// Place the unchanged full source behind a crop window. The two corners of
// the requested source rectangle must map exactly to the window's corners.
export function cropGeometry(region: readonly [number,number,number,number], sourceWidth: number, sourceHeight: number) {
  const [x,y,width,height] = region;
  if (width <= 0 || height <= 0 || x < 0 || y < 0 || x+width > 100 || y+height > 100 || sourceWidth <= 0 || sourceHeight <= 0) throw new Error('Invalid source crop');
  return { aspect:sourceWidth*width/(sourceHeight*height), width:10000/width, left:-100*x/width, top:-100*y/height };
}
