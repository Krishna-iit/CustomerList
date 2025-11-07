import { TOTAL_ROWS, compareByField, matchesQuery } from '../utils/data.js';

const BATCH = 5000;

self.onmessage = (e) => {
  const { type, payload } = e.data || {};
  if (type !== 'run') return;

  const { runId, search, sortField, sortDir } = payload;
  const dir = sortDir === 'desc' ? -1 : 1;

  if (!sortField) {
    let batch = [];
    let matchCount = 0;
    for (let id = 1; id <= TOTAL_ROWS; id++) {
      if (matchesQuery(id, search)) {
        batch.push(id);
        matchCount++;
      }
      if (batch.length >= BATCH) {
        self.postMessage({ type: 'chunk', runId, ids: batch.splice(0) });
      }
      if (id % 100000 === 0) {
        self.postMessage({ type: 'progress', runId, value: id / TOTAL_ROWS });
      }
    }
    if (batch.length) self.postMessage({ type: 'chunk', runId, ids: batch.splice(0) });
    self.postMessage({ type: 'done', runId, total: matchCount });
    return;
  }

  const matches = [];
  for (let id = 1; id <= TOTAL_ROWS; id++) {
    if (matchesQuery(id, search)) matches.push(id);
    if (id % 100000 === 0) {
      self.postMessage({ type: 'progress', runId, value: id / TOTAL_ROWS });
    }
  }

  try {
    matches.sort((a, b) => compareByField(a, b, sortField, dir));
  } catch (err) {
    matches.sort((a, b) => (dir === 1 ? a - b : b - a));
  }

  for (let i = 0; i < matches.length; i += BATCH) {
    const slice = matches.slice(i, i + BATCH);
    self.postMessage({ type: 'chunk', runId, ids: slice });
  }

  self.postMessage({ type: 'done', runId, total: matches.length });
};