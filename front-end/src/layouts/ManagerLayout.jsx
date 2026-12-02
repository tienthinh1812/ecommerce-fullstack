import { NavLink, Outlet } from "react-router-dom";
import Banner from "../components/common/Banner";

const links = [
    { to: "/manager", label: "Tổng quan", end: true },
    { to: "/manager/products", label: "Sản phẩm" },
    { to: "/manager/categories", label: "Danh mục" }
];

const ManagerLayout = () => (
    <>
        <Banner title="Quản lý" />
        <div className="container py-10">
            <nav aria-label="Khu vực quản lý"
                className="flex flex-wrap gap-x-8 gap-y-2 border-b border-gray-300 mb-8">
                {links.map((item) => (
                    <NavLink key={item.to} to={item.to} end={item.end}
                        className={({ isActive }) => `pb-3 -mb-px border-b-2 transition ${isActive
                            ? "border-black font-semibold"
                            : "border-transparent text-gray-500 hover:text-black"}`}>
                        {item.label}
                    </NavLink>
                ))}
            </nav>
            <Outlet />
        </div>
    </>
);

export default ManagerLayout;
