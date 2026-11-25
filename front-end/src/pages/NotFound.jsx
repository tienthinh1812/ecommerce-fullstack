import { Link } from "react-router-dom";
import Banner from "../components/common/Banner";

const NotFound = () => {
    return (
        <>
            <Banner title="Không tìm thấy trang" />
            <div className="container py-16 text-center">
                <p className="mb-6 text-gray-500">Đường dẫn bạn mở không tồn tại.</p>
                <Link to="/" className="px-8 py-3 bg-black text-white hover:bg-red-500 transition">
                    Về trang chủ
                </Link>
            </div>
        </>
    );
}

export default NotFound;
