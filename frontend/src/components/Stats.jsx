const ITEMS = [
  { key: 'total', label: 'Tổng số công việc' },
  { key: 'completed', label: 'Đã hoàn thành' },
  { key: 'incomplete', label: 'Chưa hoàn thành' },
  { key: 'overdue', label: 'Quá hạn' },
];

export default function Stats({ stats }) {
  return (
    <section className="stats" aria-label="Thống kê công việc">
      {ITEMS.map(({ key, label }) => (
        <div key={key} className={`stat ${key}`}>
          <span>{label}</span>
          <strong>{stats ? stats[key] : '–'}</strong>
        </div>
      ))}
    </section>
  );
}
