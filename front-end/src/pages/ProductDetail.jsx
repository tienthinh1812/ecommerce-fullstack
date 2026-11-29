import { useEffect, useRef, useState } from "react";
import { Button } from "primereact/button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFacebookF, faTwitter, faLinkedinIn, faPinterestP } from "@fortawesome/free-brands-svg-icons";
import { Link, useParams } from "react-router-dom";
import Banner from "../components/common/Banner";
import RequestError from "../components/common/RequestError";
import { getProduct } from "../services/catalogService";
import { addToCart } from "../services/cartService";
import { authError } from "../services/authService";
import { useAuth } from "../contexts/AuthContext";
import useRequest from "../hooks/useRequest";
import NotFound from "./NotFound";

const loadProduct = (id, _page, signal) => getProduct(id, signal);
const formatPrice = (value) => `${Math.round(Number(value)).toLocaleString('vi-VN')}₫`;
const storageKey = "greenshop.accessToken";

const ProductDetail = ({ id }) => {
    const { user, signOut } = useAuth();
    const { data, error, loading, retry } = useRequest(loadProduct, id);

    const [activeIndex, setActiveIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState("description");
    const [adding, setAdding] = useState(false);
    const [notice, setNotice] = useState(null);
    const sending = useRef(false);
    const mounted = useRef(false);

    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);

    if (loading) return <p role="status" className="container py-10">Đang tải sản phẩm...</p>;
    if (error?.response?.status === 404) return <NotFound />;
    if (error) {
        return (
            <>
                <Banner title="Chi tiết sản phẩm" />
                <div className="container py-10"><RequestError retry={retry} /></div>
            </>
        );
    }

    const gallery = data.images ?? [];
    const activeImage = gallery[activeIndex] ?? gallery[0];
    const soldOut = data.status === "out_of_stock" || data.stock_quantity <= 0;

    const prevImage = () => {
        if (gallery.length) setActiveIndex((activeIndex - 1 + gallery.length) % gallery.length);
    };

    const nextImage = () => {
        if (gallery.length) setActiveIndex((activeIndex + 1) % gallery.length);
    };

    const addItem = async () => {
        if (sending.current) return;
        const token = sessionStorage.getItem(storageKey);
        if (!user || !token) {
            setNotice({ type: "error", text: "Hãy đăng nhập bằng tài khoản khách hàng để thêm vào giỏ." });
            return;
        }
        if (user.role !== "CUSTOMER") {
            setNotice({ type: "error", text: "Chỉ tài khoản khách hàng mới dùng được giỏ hàng." });
            return;
        }
        sending.current = true;
        setAdding(true);
        setNotice(null);
        const current = () => mounted.current && sessionStorage.getItem(storageKey) === token;
        try {
            await addToCart(data.id, quantity, token);
            if (current()) setNotice({ type: "ok", text: "Đã thêm vào giỏ hàng." });
        } catch (failure) {
            if (!current()) return;
            if (failure.response?.status === 401) {
                signOut();
                return;
            }
            setNotice({
                type: "error",
                text: !failure.response || failure.response.status >= 500
                    ? "Chưa xác nhận được kết quả. Hãy mở giỏ hàng để kiểm tra trước khi thử lại."
                    : authError(failure)
            });
        } finally {
            sending.current = false;
            if (mounted.current) setAdding(false);
        }
    };

    return (
        <>
            <Banner title="Chi tiết sản phẩm" />
            <div className="max-w-7xl mx-auto px-6 py-10">

                {/* Top */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-14">
                    {/* LEFT */}
                    <div>
                        <div className="relative border bg-white">

                            <img
                                src={`/src/images/${activeImage?.image_url ?? ""}`}
                                alt=""
                                className="w-full h-[500px] object-contain"
                            />
                            <Button
                                className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 
                                rounded-full 
                                border 
                                bg-white 
                                hover:bg-gray-100"
                                onClick={prevImage}
                            >
                                <i className="pi pi-angle-left"></i>
                            </Button>

                            <Button
                                className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 
                                rounded-full 
                                border 
                                bg-white 
                                hover:bg-gray-100"
                                onClick={nextImage}
                            >
                                <i className="pi pi-angle-right"></i>
                            </Button>

                        </div>

                        {/* Thumbnail */}

                        <div className="flex gap-3 mt-4">

                            {gallery?.map((img, index) => (
                                <div
                                    key={index}
                                    onClick={() => setActiveIndex(index)}
                                    className={`cursor-pointer border p-2 w-24 h-24 flex items-center justify-center
                                        ${activeImage === img
                                            ? "border-black"
                                            : "border-gray-200"
                                        }`}
                                >
                                    <img
                                        src={`/src/images/${img.image_url}`}
                                        className="w-full h-full object-contain"
                                        alt=""
                                    />
                                </div>

                            ))}

                        </div>

                    </div>

                    {/* RIGHT */}

                    <div className="flex flex-col">
                        <h1 className="text-[52px] font-bold leading-tight text-black">
                            {data.name}
                        </h1>

                        {/* Price */}
                        <div className="flex items-center gap-4 mt-6">

                            <span className="text-gray-400 text-3xl line-through">
                                {formatPrice(data.original_price)}
                            </span>

                            <span className="text-3xl text-black">
                                {formatPrice(data.price)}
                            </span>

                        </div>

                        {/* Description */}

                        <p className="mt-10 text-gray-500 leading-10 text-[26px]">
                            {data?.description}
                        </p>
                        <div className="mt-14">
                            <p className="text-[26px]">
                                <span className="font-semibold text-black">
                                    Mã:
                                </span>{" "}
                                {data?.sku}
                            </p>

                            <p className="text-[26px] mt-6">
                                <span className="font-semibold text-black">
                                    Danh mục:
                                </span>{" "}
                                {data?.categories_name}
                            </p>
                        </div>


                        {/* Share */}

                        <div className="flex items-center gap-8 mt-10">

                            <span className="text-[26px]">
                                Chia sẻ:
                            </span>

                            <FontAwesomeIcon icon={faFacebookF} className="text-xl cursor-pointer hover:text-red-600 transition" />

                            <FontAwesomeIcon icon={faTwitter} className="text-xl cursor-pointer hover:text-red-600 transition" />

                            <FontAwesomeIcon icon={faLinkedinIn} className="text-xl cursor-pointer hover:text-red-600 transition" />

                            <FontAwesomeIcon icon={faPinterestP} className="text-xl cursor-pointer hover:text-red-600 transition" />
                        </div>

                        {/* Quantity */}

                        <div className="flex items-center gap-8 mt-12">

                            <div className="flex items-center">

                                <Button
                                    className="w-14 h-14 text-3xl"
                                    onClick={() => quantity > 1 && setQuantity(quantity - 1)}
                                >
                                    -
                                </Button>

                                <div
                                    className="w-16 
                                    h-16 bg-gray-100 
                                    flex items-center 
                                    justify-center 
                                    text-xl"
                                >
                                    {quantity}
                                </div>

                                <Button
                                    className="w-14 h-14 text-3xl"
                                    onClick={() => setQuantity(quantity + 1)}
                                >
                                    +
                                </Button>

                            </div>

                            <Button
                                type="button"
                                onClick={addItem}
                                disabled={adding || soldOut}
                                className="bg-black text-white
                                uppercase font-bold
                                px-14
                                h-16
                                hover:bg-gray-400
                                transition
                                disabled:opacity-50"
                            >
                                {soldOut ? "HẾT HÀNG" : adding ? "ĐANG THÊM..." : "THÊM VÀO GIỎ HÀNG"}
                            </Button>
                        </div>
                        {notice && (
                            <p role={notice.type === "error" ? "alert" : "status"}
                                className={`mt-4 ${notice.type === "error" ? "text-red-600" : "text-green-700"}`}>
                                {notice.text}{" "}
                                {notice.type === "ok" && (
                                    <Link to="/cart" className="underline underline-offset-4 hover:text-red-500">
                                        Xem giỏ hàng
                                    </Link>
                                )}
                                {notice.type === "error" && !user && (
                                    <Link to="/login" state={{ returnTo: `/products/${data.id}` }}
                                        className="underline underline-offset-4 hover:text-red-500">
                                        Đăng nhập
                                    </Link>
                                )}
                            </p>
                        )}
                    </div>
                </div>
                {/* Tabs */}
                <div className="mt-16">
                    <div className="flex gap-6 mb-12">

                        <Button
                            onClick={() => setActiveTab("description")}
                            className={`w-44 h-16 border transition
                            ${activeTab === "description"
                                    ? "bg-black text-white"
                                    : "bg-white hover:bg-gray-100"
                                }`}
                        >
                            MÔ TẢ
                        </Button>

                        <Button
                            onClick={() => setActiveTab("info")}
                            className={`w-72 h-16 border transition
                            ${activeTab === "info"
                                    ? "bg-black text-white"
                                    : "bg-white hover:bg-gray-100"
                                }`}
                        >
                            THÔNG TIN BỔ SUNG
                        </Button>

                        <Button
                            onClick={() => setActiveTab("review")}
                            className={`w-56 h-16 border transition
                            ${activeTab === "review"
                                    ? "bg-black text-white"
                                    : "bg-white hover:bg-gray-100"
                                }`}
                        >
                            ĐÁNH GIÁ (0)
                        </Button>

                    </div>

                    {/* DESCRIPTION */}

                    {activeTab === "description" && (

                        <div>

                            <h1 className="text-6xl font-light mb-8">
                                Mô tả sản phẩm
                            </h1>

                            <p className="text-gray-500 leading-10 text-xl">
                                {data?.description}
                            </p>

                        </div>

                    )}

                    {/* INFO */}

                    {activeTab === "info" && (

                        <div>

                            <h1 className="text-6xl font-light mb-10">
                                Thông tin bổ sung
                            </h1>

                            <table className="w-full border-y">

                                <tbody>

                                    <tr className="border-b">
                                        <td className="w-48 p-5 font-semibold">
                                            Chất liệu
                                        </td>
                                        <td className="p-5 text-gray-500">
                                            {data.material ?? "—"}
                                        </td>
                                    </tr>

                                </tbody>

                            </table>

                        </div>

                    )}

                    {/* REVIEW */}

                    {activeTab === "review" && (

                        <div className="space-y-6">

                            <h2 className="text-4xl">
                                Đánh giá
                            </h2>

                            <p className="text-gray-500">
                                Chưa có đánh giá nào.
                            </p>

                            <p>
                                Hãy là người đầu tiên nhận xét
                                <strong>
                                    {" "}
                                    "{data.name}"
                                </strong>
                            </p>

                            <p className="text-gray-500">
                                Email của bạn sẽ không được hiển thị công khai.
                                Các trường bắt buộc được đánh dấu *
                            </p>

                            <div>

                                <label>Tên *</label>

                                <input
                                    className="w-full h-14 border mt-2 px-4"
                                />

                            </div>

                            <div>

                                <label>Email *</label>

                                <input
                                    className="w-full h-14 border mt-2 px-4"
                                />

                            </div>

                            <div>

                                <label>Đánh giá của bạn *</label>

                                <div className="text-red-500 text-2xl mt-2">
                                    ☆ ☆ ☆ ☆ ☆
                                </div>

                            </div>

                            <div>

                                <label>Nhận xét của bạn *</label>

                                <textarea
                                    rows={5}
                                    className="w-full border mt-2 p-4"
                                />

                            </div>

                            <Button className="bg-black text-white px-10 py-4 hover:bg-neutral-800 transition">
                                GỬI ĐI
                            </Button>
                        </div>
                    )}

                </div>

            </div>
        </>
    );
}

const ProductDetailsPage = () => {
    const { id } = useParams();

    return id ? <ProductDetail key={id} id={id} /> : <NotFound />
}

export default ProductDetailsPage;

