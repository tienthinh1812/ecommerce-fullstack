import { useState } from "react";
import RequestError from "../common/RequestError";
import SafeImage from "../common/SafeImage";
import ProductModal from "./ProductModal";
import ConfirmDialog from "./ConfirmDialog";
import useAccountAction from "../../hooks/useAccountAction";
import { changeProductStatus, stopProduct } from "../../services/managementService";
import { priceText } from "../../utils/priceText";
import { productStatusLabel, statusKey } from "../../utils/managementDisplay";
import { inputClass, primaryButton, outlineButton, linkClass, badgeClass } from "./styles";

const PAGE_SIZE = 10;
const tone = { active: "good", inactive: "muted", out_of_stock: "bad" };

const ProductsPanel = ({ catalog, loading, error, retry }) => {
    const action = useAccountAction("Chưa xác nhận thay đổi. Tải lại bảng trước khi gửi lại.");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("");
    const [page, setPage] = useState(1);
    const [modal, setModal] = useState(null);
    const [stopping, setStopping] = useState(null); // sản phẩm đang xin xác nhận ngừng bán

    const products = catalog?.products ?? [];

    const term = search.trim().toLowerCase();
    const rows = products.filter((p) =>
        `${p.name} ${p.sku}`.toLowerCase().includes(term) &&
        (!filter || statusKey(p.status) === filter));
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const current = Math.min(page, pages);
    const locked = action.busy || action.blocked || loading;

    const reload = () => {
        action.reset();
        retry();
    };

    const finished = () => {
        setModal(null);
        reload();
    };

    const confirmStop = () => action.run((token) => stopProduct(stopping.id, token), () => {
        setStopping(null);
        reload();
    });

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-semibold">Quản lý sản phẩm</h2>
                <button type="button" className={primaryButton} onClick={() => setModal({ id: null })}>
                    Thêm sản phẩm
                </button>
            </div>

            <div className="flex flex-wrap items-end gap-4">
                <label className="block text-sm text-gray-500 flex-1 min-w-56">Tìm tên hoặc SKU
                    <input value={search} className={inputClass}
                        onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
                </label>
                <label className="block text-sm text-gray-500 w-48">Trạng thái
                    <select value={filter} className={inputClass}
                        onChange={(event) => { setFilter(event.target.value); setPage(1); }}>
                        <option value="">Tất cả</option>
                        {["active", "inactive", "out_of_stock"].map((s) => (
                            <option key={s} value={s}>{productStatusLabel(s)}</option>
                        ))}
                    </select>
                </label>
                <button type="button" className={outlineButton} disabled={action.busy || loading}
                    onClick={reload}>Tải lại</button>
            </div>

            {loading && <p role="status" className="mt-4 text-gray-500">Đang tải sản phẩm…</p>}
            {error && <RequestError retry={retry} />}
            {!stopping && action.message && <p role="alert" className="mt-4 text-red-600">{action.message}</p>}

            {catalog && (
                <>
                    <div className="overflow-x-auto mt-6">
                        <table className="w-full min-w-[46rem] text-left border-collapse">
                            <thead>
                                <tr className="border-b-2 border-black text-sm">
                                    <th className="py-3 pr-3">Sản phẩm</th>
                                    <th className="py-3 px-3">Giá bán</th>
                                    <th className="py-3 px-3">Kho</th>
                                    <th className="py-3 px-3">Trạng thái</th>
                                    <th className="py-3 pl-3 text-right">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((p) => (
                                    <tr key={p.id} className="border-b border-gray-300">
                                        <td className="py-3 pr-3">
                                            <div className="flex items-center gap-3">
                                                <span className="w-14 h-14 shrink-0 bg-gray-100">
                                                    <SafeImage value={p.image_url} className="w-full h-full object-contain" />
                                                </span>
                                                <span className="min-w-0 wrap-anywhere">
                                                    <span className="block font-medium">{p.name}</span>
                                                    <span className="block text-sm text-gray-500">{p.sku} · {p.category_name}</span>
                                                </span>
                                            </div>
                                        </td>
                                        <td className="py-3 px-3 tabular-nums">{priceText(p.price)}</td>
                                        <td className="py-3 px-3 tabular-nums">
                                            <span className={Number(p.stock_quantity) === 0 ? "text-red-500 font-medium" : ""}>
                                                {p.stock_quantity}
                                            </span>
                                        </td>
                                        <td className="py-3 px-3">
                                            <span className={badgeClass(tone[statusKey(p.status)])}>
                                                {productStatusLabel(p.status)}
                                            </span>
                                            <select aria-label={`Đổi trạng thái ${p.sku}`} value={statusKey(p.status)}
                                                disabled={locked}
                                                className="block mt-2 h-9 border border-gray-300 px-2 bg-white text-sm"
                                                onChange={(event) => action.run((token) =>
                                                    changeProductStatus(p.id, event.target.value, token), reload)}>
                                                {["active", "inactive", "out_of_stock"].map((s) => (
                                                    <option key={s} value={s}>{productStatusLabel(s)}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="py-3 pl-3 text-right whitespace-nowrap">
                                            <button type="button" className={outlineButton} disabled={locked}
                                                onClick={() => setModal({ id: p.id })}>Sửa</button>
                                            <button type="button"
                                                className={`${linkClass} ml-4 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed`}
                                                disabled={locked || statusKey(p.status) === "inactive"}
                                                onClick={() => { action.reset(); setStopping(p); }}>Ngừng bán</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {rows.length === 0 && <p className="py-6 text-gray-500">Không có sản phẩm phù hợp.</p>}

                    <nav aria-label="Phân trang quản lý" className="flex items-center gap-4 mt-6">
                        <button type="button" className={outlineButton} disabled={current === 1}
                            onClick={() => setPage(current - 1)}>Trước</button>
                        <span>Trang {current} / {pages} · {rows.length} sản phẩm</span>
                        <button type="button" className={outlineButton} disabled={current === pages}
                            onClick={() => setPage(current + 1)}>Sau</button>
                    </nav>
                </>
            )}

            {modal && (
                <ProductModal key={modal.id ?? "new"} id={modal.id}
                    onClose={() => setModal(null)} onDone={finished} />
            )}
            {stopping && (
                <ConfirmDialog title="Ngừng bán sản phẩm"
                    message={`Sản phẩm "${stopping.name}" sẽ bị ẩn khỏi trang bán hàng. Bạn có thể bật lại bằng cách đổi trạng thái sang "Đang bán".`}
                    confirmLabel="Ngừng bán" busy={action.busy} blocked={action.blocked}
                    error={action.message} onConfirm={confirmStop}
                    onClose={() => { setStopping(null); if (action.blocked) reload(); }} />
            )}
        </>
    );
};

export default ProductsPanel;
