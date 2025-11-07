import { useEffect, useRef, useState } from 'react';
import './styles.css';
import Header from './components/Header.jsx';
import DataTable from './components/DataTable.jsx';
import { TOTAL_ROWS } from './utils/data.js';

export default function App() {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState({ field: null, dir: 'asc' });
  const [ids, setIds] = useState(null);
  const [progress, setProgress] = useState(null);
  const [totalCount, setTotalCount] = useState(TOTAL_ROWS);

  const workerRef = useRef(null);
  const runIdRef = useRef(0);
  const bufferRef = useRef([]);

  useEffect(() => {
    workerRef.current = new Worker(new URL('./workers/queryWorker.js', import.meta.url), { type: 'module' });
    const worker = workerRef.current;

    worker.onmessage = (e) => {
      const { type, runId, value, ids: chunk, total } = e.data || {};
      if (runId !== runIdRef.current) return;

      if (type === 'progress') {
        setProgress(Math.round((value || 0) * 100));
      } else if (type === 'chunk') {
        bufferRef.current.push(...(chunk || []));
        if (bufferRef.current.length >= 10000) {
          const newIds = bufferRef.current.splice(0);
          setIds(prev => [...(prev || []), ...newIds]);
        }
      } else if (type === 'done') {
        if (bufferRef.current.length > 0) {
          const remainingIds = bufferRef.current.splice(0);
          setIds(prev => [...(prev || []), ...remainingIds]);
        }
        setTotalCount(total);
        setProgress(null);
      }
    };

    return () => worker.terminate();
  }, []);

  useEffect(() => {
    if (!workerRef.current) return;

    if (!search && !sort.field) {
      runIdRef.current += 1;
      bufferRef.current = [];
      setIds(null);
      setProgress(null);
      setTotalCount(TOTAL_ROWS);
      return;
    }

    runIdRef.current += 1;
    const runId = runIdRef.current;

    bufferRef.current = [];
    setIds([]);
    setProgress(0);

    workerRef.current.postMessage({
      type: 'run',
      payload: { runId, search, sortField: sort.field, sortDir: sort.dir },
    });
  }, [search, sort.field, sort.dir]);

  const onSort = (field) => {
    setSort(s => {
      if (s.field === field) {
        return { field, dir: s.dir === 'asc' ? 'desc' : 'asc' };
      }
      return { field, dir: 'asc' };
    });
  };

  return (
    <div className="app">
      <Header onSearch={setSearch} totalCount={totalCount} />

      {progress !== null && (
        <div className="progress-bar">
          Building results… {progress}%
        </div>
      )}

      <DataTable ids={ids} sort={sort} onSort={onSort} />
    </div>
  );
}