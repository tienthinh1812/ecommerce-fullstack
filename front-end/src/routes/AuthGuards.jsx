import { Navigate, Outlet, useLocation, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import Banner from "../components/common/Banner";

const customerPaths = ["/cart", "/checkout", "/orders", "/profile"];

const destination = (role, returnTo) => {
  if (role === "ADMIN") return "/admin";
  if (role === "MANAGER") return "/manager";
  if (role === "CUSTOMER" && (customerPaths.includes(returnTo) ||
    /^\/products\/[1-9]\d*$/.test(returnTo ?? ""))) return returnTo;
  return "/";
};

const RequireAuth = ({ roles }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();

  if (!user) {
    const returnTo = pathname.replace(/\/+$/, "");
    return <Navigate to="/login" replace state={{ returnTo }} />;
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <>
        <Banner title="Không có quyền truy cập" />
        <div className="container py-16 text-center">
          <p className="mb-6 text-gray-500">
            Tài khoản hiện tại chưa có quyền vào khu vực này.
          </p>
          <Link to="/" className="px-8 py-3 bg-black text-white hover:bg-red-500 transition">
            Về trang chủ
          </Link>
        </div>
      </>
    );
  }
  return <Outlet />;
};

const GuestOnly = () => {
  const { user } = useAuth();
  const { state } = useLocation();
  return user
    ? <Navigate to={destination(user.role, state?.returnTo)} replace />
    : <Outlet />;
};

export {
  RequireAuth,
  GuestOnly
};
