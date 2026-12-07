type StackState = { index: number; routes: readonly { name: string; key: string }[] };
type Run = { key: string; owner: string; epoch: number; offer?: Offer };
type Offer = { nonce: string; expires: number; bridgeKey?: string };
const liveRuns = new Map<string, Run>();
let sequence = 0;
const bridgeName = 'training-in-progress';

export function markTrainingRun(key: string, owner: string, epoch: number) {
  const run: Run = { key, owner, epoch };
  liveRuns.set(key, run);
  return () => { if (liveRuns.get(key) === run) liveRuns.delete(key); };
}

export function offerTrainingBridge(state: StackState, key: string, owner: string, epoch: number) {
  const top = state.routes[state.index];
  const run = liveRuns.get(key);
  if (top?.name !== 'routine-run' || top.key !== key || !run || run.owner !== owner || run.epoch !== epoch) return;
  if (run.offer && !run.offer.bridgeKey && run.offer.expires >= Date.now()) return;
  const nonce = String(++sequence) + '-' + Math.random().toString(36).slice(2);
  run.offer = { nonce, expires: Date.now() + 15_000 };
  return nonce;
}

export function verifyTrainingBridge(
  state: StackState, key: string, nonce: string, owner: string, epoch: number, claim = false,
): boolean {
  const top = state.routes[state.index];
  const below = state.routes[state.index - 1];
  if (top?.name !== bridgeName || top.key !== key || below?.name !== 'routine-run') return false;
  const run = liveRuns.get(below.key);
  const offer = run?.offer;
  if (!run || run.owner !== owner || run.epoch !== epoch || !offer || offer.nonce !== nonce) return false;
  if (offer.bridgeKey) return offer.bridgeKey === key;
  if (!claim || offer.expires < Date.now()) return false;
  offer.bridgeKey = key;
  return true;
}
