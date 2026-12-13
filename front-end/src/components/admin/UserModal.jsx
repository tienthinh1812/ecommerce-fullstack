import { useState } from "react";
import RequestError from "../common/RequestError";
import Modal from "../management/Modal";
import ConfirmDialog from "../management/ConfirmDialog";
import useAdminUsers from "../../hooks/useAdminUsers";
import useAccountAction from "../../hooks/useAccountAction";
import { useAuth } from "../../contexts/AuthContext";
import { changeAdminUser } from "../../services/adminUserService";
import { userRoles, userStatuses, userRoleLabel, userStatusLabel, dateText } from "../../utils/adminUserFilters";
import { inputClass, primaryButton, outlineButton, badgeClass } from "../management/styles";

const Row = ({ label, children }) => (
    <div className="grid grid-cols-[8rem_1fr] gap-4 py-3 border-b border-gray-300">
        <dt className="text-gray-500">{label}</dt>
        <dd className="font-medium wrap-anywhere">{children}</dd>
    </div>
);

const Details = ({ target, refresh, onChanged, onClose }) => {
    const { user } = useAuth();
    const action = useAccountAction("Chưa xác nhận kết quả. Đọc lại tài khoản trước khi thao tác tiếp.");
    const [pending, setPending] = useState(null);
    const self = Number(user.id) === Number(target.id);

    const ask = (event, field) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get(field);
        if (value === target[field]) return;
        action.reset();
        setPending({ field, value });
    };

    const confirm = () => action.run(
        (token) => changeAdminUser(target.id, pending.field, pending.value, token),
        () => {
            setPending(null);
            refresh();
            onChanged();
        });

    const shown = pending && (pending.field === "status"
        ? userStatusLabel(pending.value) : userRoleLabel(pending.value));
    const warning = pending?.field === "role" && pending.value === "ADMIN"
        ? " Vai trò Quản trị cấp toàn quyền quản lý người dùng." : "";

    return (
        <>
            <dl className="border-t border-gray-300">
                <Row label="ID">{target.id}</Row>
                <Row label="Họ tên">{target.full_name}</Row>
                <Row label="Email">{target.email}</Row>
                <Row label="Điện thoại">{target.phone ?? "Chưa có"}</Row>
                <Row label="Vai trò"><span className={badgeClass("muted")}>{userRoleLabel(target.role)}</span></Row>
                <Row label="Trạng thái"><span className={badgeClass(target.status === "ACTIVE" ? "good" : "bad")}>{userStatusLabel(target.status)}</span></Row>
                <Row label="Ngày tạo">{dateText(target.created_at)}</Row>
            </dl>

            <h3 className="text-lg font-semibold mt-8 mb-2">Vai trò và trạng thái</h3>
            {self && <p className="mb-4 text-gray-600">Đây là tài khoản đang đăng nhập. Không tự đổi vai trò hoặc trạng thái.</p>}

            <fieldset disabled={self || action.busy || action.blocked} className="grid gap-5 sm:grid-cols-2">
                <form onSubmit={(event) => ask(event, "role")} className="grid gap-3">
                    <label className="block text-sm text-gray-500">Vai trò mới
                        <select name="role" defaultValue={target.role} className={inputClass}>
                            {userRoles.map((role) => <option key={role} value={role}>{userRoleLabel(role)}</option>)}
                        </select>
                    </label>
                    <div><button type="submit" className={primaryButton}>Lưu vai trò</button></div>
                </form>
                <form onSubmit={(event) => ask(event, "status")} className="grid gap-3">
                    <label className="block text-sm text-gray-500">Trạng thái mới
                        <select name="status" defaultValue={target.status} className={inputClass}>
                            {userStatuses.map((status) => <option key={status} value={status}>{userStatusLabel(status)}</option>)}
                        </select>
                    </label>
                    <div><button type="submit" className={primaryButton}>Lưu trạng thái</button></div>
                </form>
            </fieldset>

            {!pending && action.message && <p role="alert" className="mt-4 text-red-600">{action.message}</p>}
            <p className="mt-4 text-sm text-gray-500">
                Khóa hoặc vô hiệu hóa chặn truy cập ngay ở request tiếp theo. Mở khóa không đổi vai trò hay mật khẩu.
            </p>

            <div className="flex flex-wrap justify-end gap-3 mt-6 pt-6 border-t border-gray-300">
                <button type="button" className={outlineButton} disabled={action.busy}
                    onClick={() => { action.reset(); refresh(); }}>Đọc lại tài khoản</button>
                <button type="button" className={outlineButton} disabled={action.busy} onClick={onClose}>Đóng</button>
            </div>

            {pending && (
                <ConfirmDialog title="Xác nhận thay đổi"
                    message={`Đổi ${target.email} sang "${shown}"?${warning}`}
                    confirmLabel="Xác nhận" busy={action.busy} blocked={action.blocked}
                    error={action.message} onConfirm={confirm}
                    onClose={() => { setPending(null); if (action.blocked) { action.reset(); refresh(); } }} />
            )}
        </>
    );
};

const UserModal = ({ id, onClose, onChanged }) => {
    const { data, loading, error, retry } = useAdminUsers("detail", id);
    const missing = error?.response?.status === 404;

    return (
        <Modal title="Quản lý tài khoản" size="md" onClose={onClose}>
            {loading && !data && <p role="status" className="text-gray-500">Đang tải tài khoản…</p>}
            {missing && (
                <div>
                    <p role="alert" className="text-red-600">Không tìm thấy tài khoản.</p>
                    <button type="button" className={`${primaryButton} mt-4`} onClick={() => { onChanged(); onClose(); }}>Đóng và tải lại danh sách</button>
                </div>
            )}
            {error && !missing && <RequestError retry={retry} />}
            {data && <Details key={`${data.role}:${data.status}`} target={data} refresh={retry}
                onChanged={onChanged} onClose={onClose} />}
        </Modal>
    );
};

export default UserModal;
