import { useState } from 'react';
import Modal from './Modal.jsx';

export default function ConfirmDelete({ task, onConfirm, onClose }) {
  const [deleting, setDeleting] = useState(false);

  async function confirm() {
    setDeleting(true);
    await onConfirm();
  }

  return (
    <Modal title="Xác nhận xóa" onClose={onClose}>
      <p>
        Bạn có chắc muốn xóa công việc <strong>“{task.title}”</strong>? Thao tác này không thể hoàn tác.
      </p>
      <footer className="modal-foot">
        <button type="button" className="btn" onClick={onClose} autoFocus>
          Hủy
        </button>
        <button type="button" className="btn danger" onClick={confirm} disabled={deleting}>
          {deleting ? 'Đang xóa...' : 'Xóa'}
        </button>
      </footer>
    </Modal>
  );
}
