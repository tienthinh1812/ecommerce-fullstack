import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { userRoleLabel } from "../../utils/adminUserFilters";
import { primaryButton, outlineButton } from "../management/styles";

const AdminOverview = ({ goTo, onCreate }) => {
    const { user } = useAuth();
    return (
        <>
            <h2 className="text-2xl font-semibold mb-6">Quản trị hệ thống</h2>
            <p>Đang đăng nhập bằng <strong>{user.full_name}</strong> với vai trò {userRoleLabel(user.role)}.</p>
            <p className="mt-2 text-gray-600">Quản lý tài khoản, phân quyền và truy cập khu vực vận hành bán hàng.</p>
            <div className="flex flex-wrap gap-4 mt-6">
                <button type="button" className={primaryButton} onClick={() => goTo("users")}>Quản lý người dùng</button>
                <button type="button" className={outlineButton} onClick={onCreate}>Tạo Manager</button>
                <Link to="/manager" className={`${outlineButton} inline-flex items-center`}>Quản lý bán hàng</Link>
            </div>
        </>
    );
};

export default AdminOverview;
