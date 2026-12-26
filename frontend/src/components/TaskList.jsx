import { CompleteBox, EditButtons } from './TaskActions.jsx';
import { PRIORITY_LABELS, formatCreated, formatDeadline, statusOf } from '../format.js';

export default function TaskList({ tasks, ...handlers }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th aria-label="Hoàn thành" />
            <th>Tên công việc</th>
            <th>Ngày tạo</th>
            <th>Hạn hoàn thành</th>
            <th>Ưu tiên</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => {
            const status = statusOf(task);
            return (
              <tr key={task.id}>
                <td>
                  <CompleteBox task={task} onToggle={handlers.onToggle} />
                </td>
                <td className="title-cell">
                  <span className={task.isCompleted ? 'done-text' : ''}>{task.title}</span>
                  {task.description && <small>{task.description}</small>}
                </td>
                <td>{formatCreated(task.createdAt)}</td>
                <td className={task.isOverdue ? 'late' : ''}>{formatDeadline(task.deadline)}</td>
                <td>
                  <span className={`priority ${task.priority}`}>{PRIORITY_LABELS[task.priority]}</span>
                </td>
                <td>
                  <span className={`tag ${status.key}`}>{status.label}</span>
                </td>
                <td>
                  <EditButtons task={task} {...handlers} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
