import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from './api.js';
import Stats from './components/Stats.jsx';
import FilterBar from './components/FilterBar.jsx';
import TaskBoard from './components/TaskBoard.jsx';
import TaskList from './components/TaskList.jsx';
import TaskForm from './components/TaskForm.jsx';
import ConfirmDelete from './components/ConfirmDelete.jsx';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [view, setView] = useState('board');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(undefined); // undefined: đóng, null: thêm mới
  const [deleting, setDeleting] = useState(null);
  const latest = useRef(0);

  const load = useCallback(async () => {
    const id = ++latest.current;
    try {
      const [list, summary] = await Promise.all([api.list(filter), api.stats()]);
      if (id !== latest.current) return; // bỏ kết quả cũ khi đổi bộ lọc liên tục
      setTasks(list);
      setStats(summary);
      setError('');
    } catch (err) {
      if (id === latest.current) setError(err.message);
    } finally {
      if (id === latest.current) setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  function changeFilter(value) {
    if (value === filter) return;
    setTasks([]);
    setLoading(true);
    setFilter(value);
  }

  async function save(form) {
    if (editing) await api.update(editing.id, form);
    else await api.create(form);
    setEditing(undefined);
    await load();
  }

  async function run(action) {
    try {
      await action();
      await load();
    } catch (err) {
      await load();
      setError(err.message);
    }
  }

  const keyword = search.trim().toLowerCase();
  const visible = keyword
    ? tasks.filter((t) => `${t.title} ${t.description}`.toLowerCase().includes(keyword))
    : tasks;

  const handlers = {
    onToggle: (task) => run(() => api.setStatus(task.id, !task.isCompleted)),
    onEdit: setEditing,
    onDelete: setDeleting,
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">✓ Todo App</div>
        <nav aria-label="Chế độ xem">
          {[
            ['board', 'Dạng bảng'],
            ['list', 'Dạng danh sách'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={view === value ? 'active' : ''}
              aria-pressed={view === value}
              onClick={() => setView(value)}
            >
              {label}
            </button>
          ))}
        </nav>
      </aside>

      <main>
        <header className="page-head">
          <h1>Công việc của tôi</h1>
          <button type="button" className="btn primary" onClick={() => setEditing(null)}>
            + Thêm công việc
          </button>
        </header>

        <Stats stats={stats} />
        <FilterBar filter={filter} onFilter={changeFilter} search={search} onSearch={setSearch} />

        {error && (
          <div className="alert" role="alert">
            <span>{error}</span>
            <button type="button" className="btn" onClick={load}>
              Tải lại
            </button>
          </div>
        )}

        {loading ? (
          <p className="empty">Đang tải... (máy chủ miễn phí có thể mất khoảng 1 phút để khởi động)</p>
        ) : visible.length === 0 ? (
          !error && <p className="empty">Không có công việc nào.</p>
        ) : view === 'board' ? (
          <TaskBoard tasks={visible} {...handlers} />
        ) : (
          <TaskList tasks={visible} {...handlers} />
        )}
      </main>

      {editing !== undefined && <TaskForm task={editing} onSubmit={save} onClose={() => setEditing(undefined)} />}
      {deleting && (
        <ConfirmDelete
          task={deleting}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            await run(() => api.remove(deleting.id));
            setDeleting(null);
          }}
        />
      )}
    </div>
  );
}
