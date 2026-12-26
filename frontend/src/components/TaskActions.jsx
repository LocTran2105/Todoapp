export function CompleteBox({ task, onToggle }) {
  return (
    <input
      type="checkbox"
      className="check"
      checked={task.isCompleted}
      onChange={() => onToggle(task)}
      aria-label={`${task.isCompleted ? 'Bỏ đánh dấu' : 'Đánh dấu'} hoàn thành: ${task.title}`}
      title={task.isCompleted ? 'Chuyển thành chưa hoàn thành' : 'Đánh dấu hoàn thành'}
    />
  );
}

export function EditButtons({ task, onEdit, onDelete }) {
  return (
    <span className="actions">
      <button type="button" className="icon-btn" onClick={() => onEdit(task)} aria-label={`Sửa: ${task.title}`}>
        Sửa
      </button>
      <button type="button" className="icon-btn delete" onClick={() => onDelete(task)} aria-label={`Xóa: ${task.title}`}>
        Xóa
      </button>
    </span>
  );
}
