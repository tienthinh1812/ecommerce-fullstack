import { useState } from "react";
import RequestError from "../common/RequestError";
import CategoryModal from "./CategoryModal";
import ConfirmDialog from "./ConfirmDialog";
import useAccountAction from "../../hooks/useAccountAction";
import { removeCategory } from "../../services/managementService";
import { categoryStatusLabel, statusKey } from "../../utils/managementDisplay";
import { primaryButton, outlineButton, linkClass, badgeClass } from "./styles";

const tone = { active: "good", inactive: "muted", pending: "wait" };

const CategoriesPanel = ({ catalog, loading, error, retry }) => {
    const action = useAccountAction("Chưa xác nhận kết quả. Tải lại danh mục để kiểm tra.");
    const [modal, setModal] = useState(null);
    const [removing, setRemoving] = useState(null);

    const categories = catalog?.categories ?? [];
    const locked = action.busy || action.blocked || loading;

    const reload = () => {
        action.reset();
        retry();
    };

    const finished = () => {
        setModal(null);
        reload();
    };

    const confirmRemove = () => action.run((token) => removeCategory(removing.id, token), () => {
        setRemoving(null);
        reload();
    });

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-semibold">Quản lý danh mục</h2>
                <div className="flex gap-3">
                    <button type="button" className={outlineButton} disabled={action.busy || loading}
                        onClick={reload}>Tải lại</button>
                    <button type="button" className={primaryButton}
                        onClick={() => { action.reset(); setModal({ category: null }); }}>
                        Thêm danh mục
                    </button>
                </div>
            </div>

            {loading && <p role="status" className="text-gray-500">Đang tải danh mục…</p>}
            {error && <RequestError retry={retry} />}
            {!removing && !modal && action.message && (
                <p role="alert" className="mb-4 text-red-600">{action.message}</p>
            )}

            {catalog && (
                <>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[32rem] text-left border-collapse">
                            <thead>
                                <tr className="border-b-2 border-black text-sm">
                                    <th className="py-3 pr-3">Danh mục</th>
                                    <th className="py-3 px-3">Trạng thái</th>
                                    <th className="py-3 pl-3 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {categories.map((c) => (
                                    <tr key={c.id} className="border-b border-gray-300">
                                        <td className="py-3 pr-3 wrap-anywhere">
                                            <span className="block font-medium">{c.name}</span>
                                            <span className="block text-sm text-gray-500">{c.slug}</span>
                                        </td>
                                        <td className="py-3 px-3">
                                            <span className={badgeClass(tone[statusKey(c.status)])}>
                                                {categoryStatusLabel(c.status)}
                                            </span>
                                        </td>
                                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                                            <button type="button" className={outlineButton} disabled={locked}
                                                onClick={() => { action.reset(); setModal({ category: c }); }}>Sửa</button>
                                            <button type="button"
                                                className={`${linkClass} ml-4 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed`}
                                                disabled={locked}
                                                onClick={() => { action.reset(); setRemoving(c); }}>Xóa</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {categories.length === 0 && <p className="py-6 text-gray-500">Chưa có danh mục.</p>}
                </>
            )}

            {modal && (
                <CategoryModal key={modal.category?.id ?? "new"} category={modal.category}
                    action={action} onClose={() => setModal(null)} onDone={finished} />
            )}
            {removing && (
                <ConfirmDialog title="Xóa danh mục"
                    message={`Xóa danh mục "${removing.name}"? Danh mục đang có sản phẩm hoặc danh mục con sẽ không xóa được; khi đó hãy chuyển sang "Đã ẩn".`}
                    confirmLabel="Xóa danh mục" busy={action.busy} blocked={action.blocked}
                    error={action.message} onConfirm={confirmRemove}
                    onClose={() => { setRemoving(null); if (action.blocked) reload(); }} />
            )}
        </>
    );
};

export default CategoriesPanel;
