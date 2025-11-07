import { useEffect, useRef, useState } from 'react';
import { CheckmarkIcon, FilterIcon, SearchIcon } from './Icons.jsx';

export default function Header({ onSearch, totalCount }) {
  const [value, setValue] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const debounced = useRef();

  useEffect(() => {
    clearTimeout(debounced.current);
    debounced.current = setTimeout(() => onSearch(value), 250);
    return () => clearTimeout(debounced.current);
  }, [value, onSearch]);

  return (
    <div className="header-container">
      <div className="navbar">
        <div className="logo">
          <span className="checkmark"><CheckmarkIcon /></span>
          DoubleTick
        </div>
      </div>
      
      <div className="page-header">
        <div className="title">
          All Customers
          <span className="count-badge">
            {totalCount?.toLocaleString() ?? '...'}
          </span>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-container">
          <SearchIcon />
          <input
            className="input"
            placeholder="Search Customers"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
        
        <div className="filter-container">
          <button className="btn" onClick={() => setFiltersOpen(v => !v)}>
            <FilterIcon />
            Add Filters
          </button>
          
          <div className={'dropdown ' + (filtersOpen ? 'open' : '')}>
            <div className="dropdown-item">Filter 1</div>
            <div className="dropdown-item">Filter 2</div>
            <div className="dropdown-item">Filter 3</div>
            <div className="dropdown-item">Filter 4</div>
          </div>
        </div>
      </div>
    </div>
  );
}