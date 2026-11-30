// Rough check of the visitor's connection, used to skip background video
// when it would only play blurry or keep pausing to load.
// navigator.connection exists in Chrome, Edge and Android browsers; elsewhere
// we assume the connection is fine and rely on the playback checks instead.

const SLOW_TYPES = ['slow-2g', '2g', '3g'];
const MIN_DOWNLINK_MBPS = 2.5; // about what YouTube needs for sharp 720p

export function isSlowConnection() {
  const conn = typeof navigator !== 'undefined' ? navigator.connection : undefined;
  if (!conn) return false;
  if (conn.saveData) return true;
  if (SLOW_TYPES.includes(conn.effectiveType)) return true;
  return typeof conn.downlink === 'number' && conn.downlink > 0 && conn.downlink < MIN_DOWNLINK_MBPS;
}
