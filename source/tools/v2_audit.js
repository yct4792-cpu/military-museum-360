/* Writes the numbers for CONTENT_AUDIT.md from the built /v2/ data. node source/tools/v2_audit.js > audit.json */
const fs = require('fs'), path = require('path'), vm = require('vm');
const V2 = path.resolve(__dirname, '../../v2');
const ctx = vm.createContext({ console, document: { createElement: () => ({ getContext: () => null }), addEventListener() {}, body: { dataset: {} }, documentElement: {}, querySelectorAll: () => [], dispatchEvent() {} }, CustomEvent: function () {} });
ctx.window = ctx;
['js/countries.js', 'data/exhibits.js', 'data/sources.js', 'v2js/i18n.js', 'v2js/content.js', 'v2js/lab.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(V2, f), 'utf8'), ctx, { filename: f }));
const MM = ctx.MM, C = ctx.COUNTRIES;
const counts = MM.claimCounts(), perKind = {};
const corrected = [], verifiedBy = {};
Object.keys(MM.claims).forEach(id => MM.claims[id].forEach(c => {
  const k = c.key.replace(/\d+$/, ''); perKind[k] = perKind[k] || {}; perKind[k][c.status] = (perKind[k][c.status] || 0) + 1;
  if (c.corrected) corrected.push(id + ' ' + c.key);
  if (c.src) (verifiedBy[c.src] = verifiedBy[c.src] || []).push(id + ' ' + c.key + ' (' + c.status + ')');
}));
const text = JSON.stringify([MM.EXHIBITS, MM.TOPICS, MM.T, MM.GALLERIES, MM.AID, MM.ARCHIVE]);
const rank = (text.match(/.{0,30}(strongest|最强|most powerful|最厉害|ranked|排名第).{0,30}/gi) || []);
const countryFig = { figures: 0, withSource: 0, estimates: 0, missing: 0 };
Object.values(C).forEach(c => ['per', 'budget', 'gdp', 'un', 'nuke'].forEach(k => { const o = c[k]; if (!o || o.v == null && o.act == null) { countryFig.missing++; return; } countryFig.figures++; if (o.src) countryFig.withSource++; if (o.est || k === 'per' || k === 'nuke') countryFig.estimates++; }));
console.log(JSON.stringify({
  totals: MM.TOTALS, claims: counts, claimsByKind: perKind, corrected, verifiedBy,
  sources: Object.keys(MM.SOURCES).map(k => ({ id: k, publisher: MM.SOURCES[k].publisher, url: MM.SOURCES[k].sourceURL, accessed: MM.SOURCES[k].accessDate, status: MM.SOURCES[k].verificationStatus })),
  topics: MM.TOPICS.map(t => ({ id: t.id, sources: t.sources })), textOnlyCountries: MM.TEXT_ONLY_COUNTRIES, countryFigures: countryFig,
  archive: MM.ARCHIVE.map(a => ({ id: a.id, kind: a.kind, src: a.src })), rankingPhrases: rank, labDemos: MM.LAB.map(d => d.id), aid: MM.AID.map(a => a.id)
}, null, 1));
