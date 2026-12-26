export const PRIORITY_LABELS = { Low: 'Thấp', Medium: 'Trung bình', High: 'Cao' };

// Hạn lưu dạng 00:00 UTC nên phải định dạng theo UTC để không lệch ngày.
export const formatDeadline = (iso) => new Date(iso).toLocaleDateString('vi-VN', { timeZone: 'UTC' });
export const formatCreated = (iso) => new Date(iso).toLocaleDateString('vi-VN');

export const localToday = () => new Date().toLocaleDateString('en-CA');

export function statusOf(task) {
  if (task.isCompleted) return { key: 'done', label: 'Hoàn thành' };
  if (task.isOverdue) return { key: 'overdue', label: 'Quá hạn' };
  if (task.isDueSoon) return { key: 'soon', label: 'Sắp đến hạn' };
  return { key: 'todo', label: 'Chưa hoàn thành' };
}
