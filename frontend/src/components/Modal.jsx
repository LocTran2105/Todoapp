import { useEffect, useRef } from 'react';

// Dùng <dialog> sẵn có của trình duyệt: giữ focus, đóng bằng Esc.
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <header className="modal-head">
        <h2>{title}</h2>
        <button type="button" className="icon-btn" aria-label="Đóng" onClick={onClose}>
          ✕
        </button>
      </header>
      {children}
    </dialog>
  );
}
