import { Link } from "react-router-dom";
import RequestError from "../../components/common/RequestError";
import useAccountRequest from "../../hooks/useAccountRequest";
import { statusKey } from "../../utils/managementDisplay";
import { primaryButton, outlineButton } from "../../components/management/styles";

const Stat = ({ label, value }) => (
    <div className="border border-gray-300 p-5">
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-semibold mt-1 tabular-nums">{value}</p>
    </div>
);

const ManagerDashboard = () => {
    const { data, loading, error, retry } = useAccountRequest("catalog");

    return (
        <>
            <h2 className="text-2xl font-semibold mb-6">Tổng quan danh mục và sản phẩm</h2>
            {loading && <p role="status" className="text-gray-500">Đang tải dữ liệu quản lý…</p>}
            {error && <RequestError retry={retry} />}
            {data && (
                <>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <Stat label="Sản phẩm" value={data.products.length} />
                        <Stat label="Đang bán" value={data.products.filter((p) => statusKey(p.status) === "active").length} />
                        <Stat label="Hết kho" value={data.products.filter((p) => Number(p.stock_quantity) === 0).length} />
                        <Stat label="Danh mục" value={data.categories.length} />
                    </div>
                    <p className="mt-4 text-gray-500">
                        Thống kê trên toàn bộ dữ liệu catalog quản lý vừa tải, gồm cả sản phẩm đã ẩn.
                    </p>
                    <div className="flex flex-wrap gap-4 mt-6">
                        <Link to="/manager/products" className={`${primaryButton} inline-flex items-center`}>Quản lý sản phẩm</Link>
                        <Link to="/manager/categories" className={`${outlineButton} inline-flex items-center`}>Quản lý danh mục</Link>
                    </div>
                </>
            )}
        </>
    );
};

export default ManagerDashboard;
