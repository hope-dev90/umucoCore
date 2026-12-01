// Mining lives under /mining in the unified UmucoCore app.
// appPath('/minerals/gold') → '/mining/minerals/gold'.
export const MINING_BASE = '/mining';

export const inDashboard = () => true;

export function appPath(path) {
  if (!path || !path.startsWith('/')) return path;
  if (path === MINING_BASE || path.startsWith(`${MINING_BASE}/`) || path.startsWith(`${MINING_BASE}?`)) {
    // The old "/mining" page (the mining industry) is now /mining/industry.
    return path === MINING_BASE || path.startsWith(`${MINING_BASE}?`) ? path.replace(MINING_BASE, `${MINING_BASE}/industry`) : path;
  }
  if (path === '/') return MINING_BASE;
  return MINING_BASE + path;
}
