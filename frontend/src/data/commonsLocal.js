// Local file name for a downloaded Wikimedia Commons thumbnail.
// Shared by sectorImages.js and scripts/download-commons-images.mjs.
export function commonsLocalName(file, width) {
  const base = decodeURIComponent(file)
    .replace(/\.[a-z]+$/i, '')
    .normalize('NFKD')
    .replace(/[^\w]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
    .slice(0, 80);
  return `${base}-${width}.jpg`;
}
