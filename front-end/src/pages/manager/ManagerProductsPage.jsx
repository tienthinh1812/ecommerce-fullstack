import { useState } from "react";
import { Link } from "react-router-dom";
import RequestError from "../../components/common/RequestError";
import SafeImage from "../../components/common/SafeImage";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { changeProductStatus, stopProduct } from "../../services/managementService";
import { priceText } from "../../utils/priceText";
import { productStatusLabel, statusKey } from "../../utils/managementDisplay";
import { inputClass, primaryButton, outlineButton, linkClass } from "../../components/management/styles";

const PAGE_SIZE = 10;

const ProductTable = ({ products, refresh }) => {
    const action = useAccountAction("Chưa xác nhận thay đổi. Tải lại bảng trước khi gửi lại.");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);

    const term = search.trim().toLowerCase();
    const rows = products.filter((p) => `${p.name} ${p.sku}`.toLowerCase().includes(term));
    const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const current = Math.min(page, pages);
    const locked = action.busy || action.blocked;

    const stop = (id) => {
        if (window.confirm("Ngừng kinh doanh sản phẩm này? Sản phẩm sẽ bị ẩn khỏi trang bán hàng.")) {
            action.run((token) => stopProduct(id, token), refresh);
        }
    };

    return (
        <>
            <label className="block text-sm text-gray-500 max-w-md">Tìm tên hoặc SKU trong bảng quản lý
                <input value={search} className={inputClass}
                    onChange={(event) => { setSearch(event.target.value); setPage(1); }} />
            </label>

            <div className="overflow-x-auto mt-6">
                <table className="w-full min-w-[44rem] text-left border-collapse">
                    <thead>
                        <tr className="border-b-2 border-black text-sm">
                            <th className="py-3 pr-3">Sản phẩm</th>
                            <th className="py-3 px-3">Giá bán</th>
                            <th className="py-3 px-3">Kho</th>
                            <th className="py-3 px-3">Trạng thái</th>
                            <th className="py-3 pl-3">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE).map((p) => (
                            <tr key={p.id} className="border-b border-gray-300 align-middle">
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
                                <td className="py-3 px-3 tabular-nums">{p.stock_quantity}</td>
                                <td className="py-3 px-3">
                                    <select aria-label={`Trạng thái ${p.sku}`} value={statusKey(p.status)}
                                        disabled={locked}
                                        className="h-10 border border-gray-300 px-2 bg-white"
                                        onChange={(event) => action.run((token) =>
                                            changeProductStatus(p.id, event.target.value, token), refresh)}>
                                        {["active", "inactive", "out_of_stock"].map((s) => (
                                            <option key={s} value={s}>{productStatusLabel(s)}</option>
                                        ))}
                                    </select>
                                </td>
                                <td className="py-3 pl-3 whitespace-nowrap">
                                    <Link to={`/manager/products/${p.id}/edit`} className={linkClass}>Sửa</Link>{" "}
                                    <button type="button" className={`${linkClass} ml-3 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed`}
                                        disabled={locked || statusKey(p.status) === "inactive"}
                                        onClick={() => stop(p.id)}>Ngừng bán</button>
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
                <span>Trang {current} / {pages}</span>
                <button type="button" className={outlineButton} disabled={current === pages}
                    onClick={() => setPage(current + 1)}>Sau</button>
            </nav>

            {action.message && <p role="alert" className="mt-4 text-red-600">{action.message}</p>}
            <button type="button" className={`${outlineButton} mt-4`} disabled={action.busy}
                onClick={refresh}>Tải lại bảng</button>
        </>
    );
};

const ManagerProductsPage = () => {
    const { data, loading, error, retry } = useAccountRequest("catalog");

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-semibold">Quản lý sản phẩm</h2>
                <Link to="/manager/products/new" className={`${primaryButton} inline-flex items-center`}>
                    Thêm sản phẩm
                </Link>
            </div>
            {loading && <p role="status" className="text-gray-500">Đang tải sản phẩm…</p>}
            {error && <RequestError retry={retry} />}
            {data && <ProductTable products={data.products} refresh={retry} />}
        </>
    );
};

export default ManagerProductsPage;
