import { CompleteBox, EditButtons } from './TaskActions.jsx';
import { PRIORITY_LABELS, formatCreated, formatDeadline, statusOf } from '../format.js';

const COLUMNS = [
  ['todo', 'Cần làm'],
  ['soon', 'Sắp đến hạn'],
  ['done', 'Hoàn thành'],
  ['overdue', 'Quá hạn'],
];

export default function TaskBoard({ tasks, ...handlers }) {
  return (
    <div className="board">
      {COLUMNS.map(([key, label]) => {
        const items = tasks.filter((task) => statusOf(task).key === key);
        return (
          <section key={key} className="column">
            <h2>
              <span className={`tag ${key}`}>{label}</span>
              <span className="count">{items.length}</span>
            </h2>
            {items.length === 0 && <p className="column-empty">Không có công việc</p>}
            {items.map((task) => (
              <article key={task.id} className="card">
                <div className="card-head">
                  <CompleteBox task={task} onToggle={handlers.onToggle} />
                  <h3 className={task.isCompleted ? 'done-text' : ''}>{task.title}</h3>
                </div>
                {task.description && <p className="desc">{task.description}</p>}
                <dl>
                  <div>
                    <dt>Ngày tạo</dt>
                    <dd>{formatCreated(task.createdAt)}</dd>
                  </div>
                  <div>
                    <dt>Hạn</dt>
                    <dd className={task.isOverdue ? 'late' : ''}>{formatDeadline(task.deadline)}</dd>
                  </div>
                </dl>
                <div className="card-foot">
                  <span className={`priority ${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
                  <EditButtons task={task} {...handlers} />
                </div>
              </article>
            ))}
          </section>
        );
      })}
    </div>
  );
}
