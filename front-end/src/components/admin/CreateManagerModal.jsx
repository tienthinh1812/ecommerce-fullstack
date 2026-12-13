import { useState } from "react";
import Modal from "../management/Modal";
import useAccountAction from "../../hooks/useAccountAction";
import { createManager } from "../../services/adminUserService";
import { inputClass, primaryButton, outlineButton } from "../management/styles";

const CreateManagerModal = ({ onClose, onCreated }) => {
    const [invalid, setInvalid] = useState("");
    const action = useAccountAction("Chưa xác nhận đã tạo. Tìm email trong danh sách trước khi tạo lại.");

    const submit = (event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const body = Object.fromEntries(["full_name", "email", "phone"].map((key) =>
            [key, String(fields.get(key) ?? "").trim()]));
        body.password = String(fields.get("password") ?? "");
        const valid = body.full_name.length > 0 && body.full_name.length <= 100 &&
            body.email.length <= 255 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email) &&
            /^\+?\d{10,15}$/.test(body.phone) && body.password.length >= 8 &&
            new TextEncoder().encode(body.password).length <= 72;
        if (!valid) {
            setInvalid("Kiểm tra tên, email, điện thoại (10 đến 15 số) và mật khẩu từ 8 ký tự, tối đa 72 byte.");
            return;
        }
        setInvalid("");
        action.run((token) => createManager(body, token), (created) => onCreated(created));
    };

    return (
        <Modal title="Tạo tài khoản Manager" size="sm" locked={action.busy} onClose={onClose}>
            <p className="mb-5 text-gray-600">Tài khoản mới có vai trò Quản lý và trạng thái Hoạt động do máy chủ gán.</p>
            <form onSubmit={submit} autoComplete="off">
                <fieldset disabled={action.busy || action.blocked} className="grid gap-5">
                    <label className="block text-sm text-gray-500">Họ tên
                        <input name="full_name" required maxLength="100" className={inputClass} />
                    </label>
                    <label className="block text-sm text-gray-500">Email
                        <input name="email" type="email" required maxLength="255" className={inputClass} />
                    </label>
                    <label className="block text-sm text-gray-500">Điện thoại
                        <input name="phone" type="tel" required className={inputClass} />
                    </label>
                    <label className="block text-sm text-gray-500">Mật khẩu ban đầu (tối thiểu 8 ký tự)
                        <input name="password" type="password" required autoComplete="new-password" className={inputClass} />
                    </label>
                </fieldset>

                {(invalid || action.message) && (
                    <p role="alert" className="mt-4 text-red-600">{invalid || action.message}</p>
                )}

                <div className="flex flex-wrap justify-end gap-3 mt-6">
                    <button type="button" className={outlineButton} disabled={action.busy} onClick={onClose}>Hủy</button>
                    {action.blocked ? (
                        <button type="button" className={primaryButton} onClick={onClose}>Đóng và kiểm tra danh sách</button>
                    ) : (
                        <button type="submit" className={primaryButton} disabled={action.busy}>
                            {action.busy ? "Đang tạo…" : "Tạo Manager"}
                        </button>
                    )}
                </div>
            </form>
        </Modal>
    );
};

export default CreateManagerModal;
