const FILTERS = [
  ['all', 'Tất cả'],
  ['completed', 'Đã hoàn thành'],
  ['incomplete', 'Chưa hoàn thành'],
  ['high', 'Ưu tiên cao'],
  ['overdue', 'Quá hạn'],
];

export default function FilterBar({ filter, onFilter, search, onSearch }) {
  return (
    <div className="toolbar">
      <div className="filters" role="group" aria-label="Lọc công việc">
        {FILTERS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={`chip ${filter === value ? 'active' : ''}`}
            aria-pressed={filter === value}
            onClick={() => onFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <input
        type="search"
        className="search"
        placeholder="Tìm công việc..."
        aria-label="Tìm công việc"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
      />
    </div>
  );
}
