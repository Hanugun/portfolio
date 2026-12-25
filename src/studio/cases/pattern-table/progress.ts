// Two devices and one shared copy. It follows the course's own rules: mergeStates in app/state.js,
// the requests in app/sync.js and the revision check in sync/worker.js. Only solved problems are modelled.
export type DeviceId = 'phone' | 'laptop';
export type Rule = 'merge' | 'replace';
/** What is solved, and when: minutes since the start. */
export type Copy = Record<string, number>;
export interface Device { copy: Copy; rev: number; unsent: boolean; had: string[] }
export interface Request { from: DeviceId; kind: 'put' | 'get'; rev: number; status: 200 | 204 | 409; now: number; took?: string[] }
export interface World { rule: Rule; clock: number; shared: { copy: Copy; rev: number; had: string[] }; devices: Record<DeviceId, Device>; requests: Request[]; both: string[] }

export const DEVICES: DeviceId[] = ['phone', 'laptop'];
const ids = (copy: Copy) => Object.keys(copy);
const add = (list: string[], more: string[]) => [...new Set([...list, ...more])];
const same = (a: Copy, b: Copy) => ids(a).length === ids(b).length && ids(a).every(id => a[id] === b[id]);

/** Everything either copy holds. When both solved a problem, the earlier time stays. */
export function mergeCopies(a: Copy, b: Copy): Copy {
  const out = { ...a };
  for (const id of ids(b)) out[id] = id in out ? Math.min(out[id], b[id]) : b[id];
  return out;
}
export function start(rule: Rule = 'merge'): World {
  const shared = { Hs: 1, Tp: 2 };
  const device = (extra: Copy): Device => { const copy = { ...shared, ...extra }; return { copy, rev: 1, unsent: true, had: ids(copy) }; };
  return { rule, clock: 6, shared: { copy: { ...shared }, rev: 1, had: ids(shared) }, devices: { phone: device({ Sw: 4, St: 5 }), laptop: device({ Dp: 3 }) }, requests: [], both: [] };
}
export function solve(world: World, id: DeviceId, topic: string): World {
  const device = world.devices[id];
  if (topic in device.copy) return world;
  const copy = { ...device.copy, [topic]: world.clock };
  return { ...world, clock: world.clock + 1, devices: { ...world.devices, [id]: { ...device, copy, unsent: true, had: add(device.had, [topic]) } } };
}

/** One device syncs. Unsent work goes up first; a device without any asks whether the shared copy moved on. */
export function sync(world: World, id: DeviceId): World {
  let { shared } = world, device = { ...world.devices[id] }, push = device.unsent, both: string[] = [];
  const requests: Request[] = [];
  for (let attempt = 0; attempt < 6; attempt++) {
    if (!push) {
      if (shared.rev === device.rev) { requests.push({ from: id, kind: 'get', rev: device.rev, status: 204, now: shared.rev }); break; }
      const copy = world.rule === 'merge' ? mergeCopies(device.copy, shared.copy) : { ...shared.copy };
      requests.push({ from: id, kind: 'get', rev: device.rev, status: 200, now: shared.rev, took: ids(shared.copy).filter(topic => !(topic in device.copy)) });
      both = ids(shared.copy).filter(topic => topic in device.copy && device.copy[topic] !== shared.copy[topic]);
      device = { ...device, copy, rev: shared.rev, had: add(device.had, ids(copy)) };
      if (!device.unsent || same(copy, shared.copy)) { device.unsent = false; break; }
      push = true;
    }
    if (world.rule === 'merge' && shared.rev !== device.rev) {
      requests.push({ from: id, kind: 'put', rev: device.rev, status: 409, now: shared.rev });
      push = false;
      continue;
    }
    shared = { copy: { ...device.copy }, rev: shared.rev + 1, had: add(shared.had, ids(device.copy)) };
    requests.push({ from: id, kind: 'put', rev: device.rev, status: 200, now: shared.rev });
    device = { ...device, rev: shared.rev, unsent: false };
    break;
  }
  return { ...world, shared, requests, both, devices: { ...world.devices, [id]: device } };
}

/** Solved at some point, and now in no copy at all. */
export function lost({ shared, devices }: World): string[] {
  const ever = add(devices.phone.had, devices.laptop.had);
  return ever.filter(topic => !(topic in shared.copy) && DEVICES.every(id => !(topic in devices[id].copy)));
}
/** Work a place had and no longer has. */
export const gone = ({ copy, had }: { copy: Copy; had: string[] }) => had.filter(topic => !(topic in copy));
export const settled = ({ shared, devices }: World) => DEVICES.every(id => !devices[id].unsent && same(devices[id].copy, shared.copy));
