import { useState } from 'react';
import Modal from './Modal.jsx';
import { PRIORITY_LABELS, localToday } from '../format.js';

// Dùng chung cho thêm (task = null) và cập nhật công việc.
export default function TaskForm({ task, onSubmit, onClose }) {
  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    deadline: task?.deadline.slice(0, 10) ?? '',
    priority: task?.priority ?? 'Medium',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    const found = {};
    if (!form.title.trim()) found.title = 'Vui lòng nhập tên công việc';
    if (!form.deadline) found.deadline = 'Vui lòng chọn ngày hết hạn';
    setErrors(found);
    setMessage('');
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      await onSubmit(form);
    } catch (error) {
      setErrors(error.fields ?? {});
      setMessage(error.message);
      setSaving(false);
    }
  }

  return (
    <Modal title={task ? 'Cập nhật công việc' : 'Thêm công việc'} onClose={onClose}>
      <form onSubmit={submit} noValidate>
        <label>
          Tên công việc *
          <input name="title" value={form.title} onChange={change} maxLength={200} autoFocus />
          {errors.title && <span className="field-error">{errors.title}</span>}
        </label>
        <label>
          Mô tả
          <textarea name="description" value={form.description} onChange={change} rows={4} maxLength={2000} />
          {errors.description && <span className="field-error">{errors.description}</span>}
        </label>
        <div className="row">
          <label>
            Ngày hết hạn *
            <input type="date" name="deadline" value={form.deadline} onChange={change} />
            {errors.deadline && <span className="field-error">{errors.deadline}</span>}
            {form.deadline && form.deadline < localToday() && (
              <span className="field-warning">Ngày này đã qua, công việc sẽ bị tính là quá hạn.</span>
            )}
          </label>
          <label>
            Mức độ ưu tiên
            <select name="priority" value={form.priority} onChange={change}>
              {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            {errors.priority && <span className="field-error">{errors.priority}</span>}
          </label>
        </div>
        {message && <p className="field-error" role="alert">{message}</p>}
        <footer className="modal-foot">
          <button type="button" className="btn" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="btn primary" disabled={saving}>
            {saving ? 'Đang lưu...' : task ? 'Lưu thay đổi' : 'Thêm công việc'}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
