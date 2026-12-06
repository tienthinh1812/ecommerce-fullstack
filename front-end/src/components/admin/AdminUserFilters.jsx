import { useState } from "react";
import { userRoles, userStatuses, userRoleLabel, userStatusLabel, readAdminFilters }
    from "../../utils/adminUserFilters";
import { inputClass, primaryButton, outlineButton } from "../management/styles";

const AdminUserFilters = ({ filters, apply }) => {
    const [message, setMessage] = useState("");

    const submit = (event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        for (const [key, value] of new FormData(event.currentTarget)) {
            if (String(value).trim()) params.set(key, String(value).trim());
        }
        try {
            apply(readAdminFilters(params).filters);
            setMessage("");
        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto_auto] gap-4 items-end">
            <label className="block text-sm text-gray-500">Tìm tên, email hoặc điện thoại
                <input name="q" maxLength="100" defaultValue={filters.q ?? ""} className={inputClass} />
            </label>
            <label className="block text-sm text-gray-500">Vai trò
                <select name="role" defaultValue={filters.role ?? ""} className={inputClass}>
                    <option value="">Tất cả vai trò</option>
                    {userRoles.map((role) => <option key={role} value={role}>{userRoleLabel(role)}</option>)}
                </select>
            </label>
            <label className="block text-sm text-gray-500">Trạng thái
                <select name="status" defaultValue={filters.status ?? ""} className={inputClass}>
                    <option value="">Tất cả trạng thái</option>
                    {userStatuses.map((status) => <option key={status} value={status}>{userStatusLabel(status)}</option>)}
                </select>
            </label>
            <button type="submit" className={primaryButton}>Tìm và lọc</button>
            <button type="button" className={outlineButton} onClick={() => apply({})}>Xóa bộ lọc</button>
            {message && <p role="alert" className="sm:col-span-2 lg:col-span-5 text-red-600">{message}</p>}
        </form>
    );
};

export default AdminUserFilters;
