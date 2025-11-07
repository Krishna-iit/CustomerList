import { useMemo, useRef, useState } from 'react';
import { TOTAL_ROWS, ROW_HEIGHT, recordForId, formatDateTime } from '../utils/data.js';
import SortIndicator from './SortIndicator.jsx';
import { UserIcon } from './Icons.jsx';

export default function DataTable({ ids, sort, onSort }) {
  const containerRef = useRef(null);
  const [scrollTop, setScrollTop] = useState(0);

  const total = ids?.length ?? TOTAL_ROWS;
  const onScroll = (e) => setScrollTop(e.currentTarget.scrollTop);

  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - 10); 
  const endIndex = Math.min(total, startIndex + Math.ceil((window.innerHeight / ROW_HEIGHT)) + 20);

  const visibleRows = useMemo(() => {
    const rows = [];
    for (let i = startIndex; i < endIndex; i++) {
      const id = ids ? ids[i] : (i + 1);
      if (!id) continue;
      rows.push(recordForId(id));
    }
    return rows;
  }, [ids, startIndex, endIndex]);

  const topPad = startIndex * ROW_HEIGHT;
  const bottomPad = (total - endIndex) * ROW_HEIGHT;

  const headerCell = (label, field) => {
    const active = sort?.field === field;
    return (
      <div className="th sortable" onClick={() => onSort(field)}>
        {label}
        <SortIndicator active={active} direction={sort?.dir} />
      </div>
    );
  };

  return (
    <div className="table-wrap">
      <div className="thead">
        <div className="row">
          <div className="th"><div className="checkbox" /></div>
          {headerCell('Customer', 'name')}
          {headerCell('Score', 'score')}
          {headerCell('Email', 'email')}
          {headerCell('Last message sent at', 'lastMessageAt')}
          {headerCell('Added by', 'addedBy')}
        </div>
      </div>

      <div className="tbody" ref={containerRef} onScroll={onScroll}>
        <div style={{ height: topPad }} />
        {visibleRows.map(r => (
          <div className="row" key={r.id} style={{ height: ROW_HEIGHT }}>
            <div className="td"><div className="checkbox" /></div>
            <div className="td">
              <div className="customer-cell">
                <span className="avatar">{r.avatar}</span>
                <div className="customer-info">
                  <div className="name">{r.name}</div>
                  <div className="phone">{r.phone}</div>
                </div>
              </div>
            </div>
            <div className="td">{r.score}</div>
            <div className="td">{r.email}</div>
            <div className="td">{formatDateTime(r.lastMessageAt)}</div>
            <div className="td">
              <div className="added-by-cell">
                <UserIcon />
                {r.addedBy}
              </div>
            </div>
          </div>
        ))}
        <div style={{ height: bottomPad }} />
      </div>
    </div>
  );
}