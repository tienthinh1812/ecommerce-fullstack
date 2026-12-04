import Modal from "./Modal";
import { dangerButton, outlineButton } from "./styles";

const ConfirmDialog = ({ title, message, confirmLabel, busy, blocked, error, onConfirm, onClose }) => (
    <Modal title={title} size="sm" locked={busy} onClose={onClose}>
        <p className="text-gray-700">{message}</p>
        {error && <p role="alert" className="mt-4 text-red-600">{error}</p>}
        <div className="flex flex-wrap justify-end gap-3 mt-6">
            <button type="button" className={outlineButton} disabled={busy} onClick={onClose}>
                {blocked ? "Đóng" : "Hủy"}
            </button>
            {!blocked && (
                <button type="button" className={dangerButton} disabled={busy} onClick={onConfirm}>
                    {busy ? "Đang xử lý…" : confirmLabel}
                </button>
            )}
        </div>
    </Modal>
);

export default ConfirmDialog;
