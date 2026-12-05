import RequestError from "../common/RequestError";
import { statusKey } from "../../utils/managementDisplay";
import { primaryButton, outlineButton } from "./styles";

const Stat = ({ label, value }) => (
    <div className="border border-gray-300 p-5">
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-semibold mt-1 tabular-nums">{value}</p>
    </div>
);

const OverviewPanel = ({ catalog, loading, error, retry, goTo }) => (
    <>
        <h2 className="text-2xl font-semibold mb-6">Tổng quan danh mục và sản phẩm</h2>
        {loading && !catalog && <p role="status" className="text-gray-500">Đang tải dữ liệu quản lý…</p>}
        {error && <RequestError retry={retry} />}
        {catalog && (
            <>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Stat label="Sản phẩm" value={catalog.products.length} />
                    <Stat label="Đang bán" value={catalog.products.filter((p) => statusKey(p.status) === "active").length} />
                    <Stat label="Hết kho" value={catalog.products.filter((p) => Number(p.stock_quantity) === 0).length} />
                    <Stat label="Danh mục" value={catalog.categories.length} />
                </div>
                <p className="mt-4 text-gray-500">
                    Thống kê trên toàn bộ dữ liệu catalog quản lý vừa tải, gồm cả sản phẩm đã ẩn.
                </p>
                <div className="flex flex-wrap gap-4 mt-6">
                    <button type="button" className={primaryButton} onClick={() => goTo("products")}>Quản lý sản phẩm</button>
                    <button type="button" className={outlineButton} onClick={() => goTo("categories")}>Quản lý danh mục</button>
                </div>
            </>
        )}
    </>
);

export default OverviewPanel;
