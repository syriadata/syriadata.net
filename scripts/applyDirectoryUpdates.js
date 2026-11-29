const updates = require('../src/data/directory-updates.json');

function applyDirectoryUpdates(sheetRows) {
  const sources = sheetRows.map(source => ({
    ...source,
    url: updates.urls[source.url] || source.url,
    logo: updates.logos[source.logo] || source.logo || updates.defaultLogos[source.url] || '/globe.svg',
  }));
  const urlKey = url => (url || '').trim().replace(/\/$/, '');
  const sheetUrls = new Set(sources.map(source => urlKey(source.url)));
  return sources.concat(updates.added.filter(source => !sheetUrls.has(urlKey(source.url))));
}

module.exports = { applyDirectoryUpdates };
