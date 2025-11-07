export default function SortIndicator({ active, direction }) {
  if (!active) return null;
  return <span className="sort-indicator">{direction === 'asc' ? '▲' : '▼'}</span>;
}