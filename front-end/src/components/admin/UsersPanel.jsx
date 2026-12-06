import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import RequestError from "../common/RequestError";
import AdminUserFilters from "./AdminUserFilters";
import useAdminUsers from "../../hooks/useAdminUsers";
import { readAdminFilters, userRoleLabel, userStatusLabel } from "../../utils/adminUserFilters";
import { primaryButton, outlineButton, badgeClass } from "../management/styles";

const roleTone = { ADMIN: "bad", MANAGER: "wait", CUSTOMER: "muted" };
const statusTone = { ACTIVE: "good", LOCKED: "wait", DISABLED: "bad" };

const Users = ({ filters, page, go, onOpen }) => {
    const { data, loading, error, retry } = useAdminUsers("list", filters, page);
    const [shown, setShown] = useState(null);

    if (data && data !== shown) setShown(data);

    return (
        <>
            {loading && <p role="status" className="mt-4 text-gray-500">Đang tải người dùng…</p>}
            {error && (
                <RequestError retry={retry}
                    message={`${error.response?.data?.message ?? "Chưa tải được dữ liệu."}${error.response?.status ? ` (mã ${error.response.status})` : ""}`} />
            )}
            {shown && !error && (
                <>
                    <p className="mt-6 text-gray-500">
                        Trang {page} có {shown.items.length} tài khoản phù hợp.
                        <button type="button" onClick={retry} disabled={loading}
                            className="ml-4 underline underline-offset-4 hover:text-red-500 cursor-pointer disabled:opacity-50">
                            Tải lại danh sách
                        </button>
                    </p>
                    {shown.items.length === 0 ? (
                        <p className="py-6 text-gray-500">{page === 1 ? "Không có tài khoản nào khớp với bộ lọc hiện tại." : "Không có tài khoản trong trang này."}</p>
                    ) : (
                        <div className="overflow-x-auto mt-4">
                            <table className="w-full min-w-[44rem] text-left border-collapse">
                                <thead>
                                    <tr className="border-b-2 border-black text-sm">
                                        <th className="py-3 pr-3">Tài khoản</th>
                                        <th className="py-3 px-3">Liên hệ</th>
                                        <th className="py-3 px-3">Vai trò</th>
                                        <th className="py-3 px-3">Trạng thái</th>
                                        <th className="py-3 pl-3 text-right">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {shown.items.map((user) => (
                                        <tr key={user.id} className="border-b border-gray-300">
                                            <td className="py-3 pr-3 wrap-anywhere">
                                                <span className="block font-medium">{user.full_name}</span>
                                                <span className="block text-sm text-gray-500">ID {user.id}</span>
                                            </td>
                                            <td className="py-3 px-3 wrap-anywhere">
                                                <span className="block">{user.email}</span>
                                                <span className="block text-sm text-gray-500">{user.phone ?? "Chưa có điện thoại"}</span>
                                            </td>
                                            <td className="py-3 px-3">
                                                <span className={badgeClass(roleTone[user.role])}>{userRoleLabel(user.role)}</span>
                                            </td>
                                            <td className="py-3 px-3">
                                                <span className={badgeClass(statusTone[user.status])}>{userStatusLabel(user.status)}</span>
                                            </td>
                                            <td className="py-3 pl-3 text-right">
                                                <button type="button" className={outlineButton}
                                                    onClick={() => onOpen(user.id)}>Xem và quản lý</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <nav aria-label="Phân trang người dùng" className="flex flex-wrap items-center gap-4 mt-6">
                        <button type="button" className={outlineButton} disabled={page === 1}
                            onClick={() => go(page - 1)}>Trang trước</button>
                        <span>Trang {page}</span>
                        <button type="button" className={outlineButton}
                            disabled={!shown.pagination.has_next || page >= 1000000}
                            onClick={() => go(page + 1)}>Trang sau</button>
                        {page > 1 && shown.items.length === 0 && (
                            <button type="button" className={outlineButton} onClick={() => go(1)}>Về trang đầu</button>
                        )}
                    </nav>
                </>
            )}
        </>
    );
};

const UsersPanel = ({ onOpen, onCreate }) => {
    const [params, setParams] = useSearchParams();
    let current;
    let invalid;
    try {
        current = readAdminFilters(params);
    } catch (error) {
        invalid = error.message;
    }

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-semibold">Quản lý người dùng</h2>
                <button type="button" className={primaryButton} onClick={onCreate}>Tạo tài khoản Manager</button>
            </div>
            {invalid ? (
                <section>
                    <p role="alert" className="text-red-600">{invalid}</p>
                    <button type="button" className={`${outlineButton} mt-4`} onClick={() => setParams({})}>
                        Mở danh sách chuẩn
                    </button>
                </section>
            ) : (
                <>
                    <AdminUserFilters key={params.toString()} filters={current.filters}
                        apply={(filters) => setParams(filters)} />
                    <Users filters={current.filters} page={current.page} onOpen={onOpen}
                        go={(page) => setParams({ ...current.filters, page: String(page) })} />
                </>
            )}
        </>
    );
};

export default UsersPanel;
