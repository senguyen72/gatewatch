export function gateVerdict(result) {
  if (result === undefined || result === null) return 'unknown';
  if (typeof result !== 'boolean') return 'unknown';
  return result ? 'pass' : 'fail';
}