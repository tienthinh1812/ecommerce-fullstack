import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFacebookF, faTwitter, faLinkedinIn, faPinterestP } from "@fortawesome/free-brands-svg-icons";
import { faChevronLeft, faChevronRight, faMinus, faPlus } from "@fortawesome/free-solid-svg-icons";
import { Link, useParams } from "react-router-dom";
import Banner from "../components/common/Banner";
import RequestError from "../components/common/RequestError";
import { getProduct } from "../services/catalogService";
import { addToCart } from "../services/cartService";
import { getCartItemCount } from "../utils/cartUtils";
import { authError } from "../services/authService";
import { useAuth } from "../contexts/AuthContext";
import { useCartCount } from "../contexts/CartCountContext";
import useRequest from "../hooks/useRequest";
import SafeImage from "../components/common/SafeImage";
import NotFound from "./NotFound";

const loadProduct = (id, _page, signal) => getProduct(id, signal);
const formatPrice = (value) => `${Math.round(Number(value)).toLocaleString('vi-VN')}₫`;
const storageKey = "greenshop.accessToken";

const ProductDetail = ({ id }) => {
    const { user, signOut } = useAuth();
    const { setCount, refresh } = useCartCount();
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
    const stock = Number(data.stock_quantity);
    const hasStock = Number.isFinite(stock);
    const soldOut = data.status === "out_of_stock" || (hasStock && stock <= 0);
    const maxQuantity = hasStock ? Math.max(stock, 1) : Infinity;
    const price = Number(data.price);
    const original = Number(data.original_price);
    const discount = original > price && price >= 0 ? Math.round((1 - price / original) * 100) : 0;
    const stockText = soldOut
        ? "Hết hàng"
        : hasStock && stock <= 5
            ? `Chỉ còn ${stock} sản phẩm`
            : "Còn hàng";
    const specs = [
        ["Mã sản phẩm", data.sku],
        ["Chất liệu", data.material],
        ["Danh mục", data.categories_name],
        ["Tình trạng", stockText]
    ].filter(([, value]) => value);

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
            const cart = await addToCart(data.id, quantity, token);
            if (Array.isArray(cart?.items)) setCount(getCartItemCount(cart.items));
            else refresh();
            if (current()) setNotice({ type: "ok", text: "Đã thêm vào giỏ hàng." });
        } catch (failure) {
            if (!current()) return;
            if (failure.response?.status === 401) {
                signOut();
                return;
            }
            let text;
            if (!failure.response && failure.code === "ECONNABORTED") {
                text = "Máy chủ phản hồi quá lâu. Hãy mở giỏ hàng để kiểm tra trước khi thử lại.";
            } else if (!failure.response) {
                text = "Không kết nối được máy chủ. Kiểm tra Back-end đang chạy, VITE_API_URL và FRONTEND_URL (CORS).";
            } else if (failure.response.status >= 500) {
                text = `Máy chủ báo lỗi (${failure.response.status}). Xem lỗi trong cửa sổ chạy Back-end, rồi mở giỏ hàng kiểm tra trước khi thử lại.`;
            } else {
                text = authError(failure);
            }
            setNotice({ type: "error", text });
        } finally {
            sending.current = false;
            if (mounted.current) setAdding(false);
        }
    };

    const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500";
    const arrow = `absolute top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white border border-gray-300 hover:bg-black hover:text-white transition cursor-pointer ${focus}`;
    const tab = (name) => `px-1 pb-3 -mb-px border-b-2 cursor-pointer transition ${focus} ${activeTab === name
        ? "border-black font-semibold text-black"
        : "border-transparent text-gray-500 hover:text-black"}`;

    return (
        <>
            <Banner title="Chi tiết sản phẩm" />
            <div className="container py-10 lg:py-14">
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-10 lg:gap-16">

                    {/* Thư viện ảnh */}
                    <div className="lg:grid lg:grid-cols-[5.5rem_minmax(0,1fr)] lg:gap-4 lg:items-start">
                        <div className="relative aspect-4/3 bg-gray-100 lg:order-2">
                            <SafeImage key={activeImage?.image_url} value={activeImage?.image_url} alt={data.name}
                                className="w-full h-full object-contain" />
                            {gallery.length > 1 && (
                                <>
                                    <button type="button" aria-label="Ảnh trước" onClick={prevImage}
                                        className={`${arrow} left-3`}>
                                        <FontAwesomeIcon icon={faChevronLeft} />
                                    </button>
                                    <button type="button" aria-label="Ảnh sau" onClick={nextImage}
                                        className={`${arrow} right-3`}>
                                        <FontAwesomeIcon icon={faChevronRight} />
                                    </button>
                                    <span className="absolute bottom-3 right-3 bg-white px-3 py-1 text-sm tabular-nums">
                                        {(gallery.indexOf(activeImage) + 1)} / {gallery.length}
                                    </span>
                                </>
                            )}
                            {discount > 0 && (
                                <span className="absolute top-3 left-3 bg-black text-white py-1 px-3 text-sm">
                                    -{discount}%
                                </span>
                            )}
                        </div>

                        {gallery.length > 1 && (
                            <div className="flex lg:flex-col gap-3 mt-3 lg:mt-0 overflow-x-auto lg:overflow-y-auto lg:max-h-[30rem] lg:order-1">
                                {gallery.map((img, index) => (
                                    <button key={img.id ?? index} type="button"
                                        aria-label={`Xem ảnh ${index + 1}`}
                                        aria-current={activeImage === img}
                                        onClick={() => setActiveIndex(index)}
                                        className={`shrink-0 w-20 h-20 p-1 border bg-gray-100 cursor-pointer ${focus}
                                            ${activeImage === img ? "border-black" : "border-transparent hover:border-gray-400"}`}>
                                        <SafeImage value={img.image_url}
                                            className="w-full h-full object-contain" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Thông tin và mua hàng */}
                    <div className="lg:sticky lg:top-6 lg:self-start">
                        <h1 className="text-3xl lg:text-4xl font-semibold leading-tight tracking-tight">
                            {data.name}
                        </h1>

                        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mt-5 tabular-nums">
                            <span className="text-3xl text-red-500">{formatPrice(data.price)}</span>
                            {discount > 0 && (
                                <span className="text-lg text-gray-400 line-through">
                                    {formatPrice(data.original_price)}
                                </span>
                            )}
                        </div>

                        <dl className="mt-8 border-t border-gray-300">
                            {specs.map(([label, value]) => (
                                <div key={label}
                                    className="grid grid-cols-[8rem_1fr] gap-4 py-3 border-b border-gray-300">
                                    <dt className="text-gray-500">{label}</dt>
                                    <dd className={`font-medium wrap-anywhere ${label === "Tình trạng" && (soldOut || stockText.startsWith("Chỉ còn")) ? "text-red-500" : ""}`}>
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>

                        <div className="flex flex-wrap gap-4 mt-8">
                            <div className="inline-flex items-stretch border border-gray-300 h-14">
                                <button type="button" aria-label="Giảm số lượng"
                                    disabled={quantity <= 1}
                                    onClick={() => setQuantity(quantity - 1)}
                                    className={`w-12 cursor-pointer hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed ${focus}`}>
                                    <FontAwesomeIcon icon={faMinus} />
                                </button>
                                <span aria-live="polite" aria-label={`Số lượng ${quantity}`}
                                    className="w-14 flex items-center justify-center tabular-nums text-lg">
                                    {quantity}
                                </span>
                                <button type="button" aria-label="Tăng số lượng"
                                    disabled={quantity >= maxQuantity}
                                    onClick={() => setQuantity(quantity + 1)}
                                    className={`w-12 cursor-pointer hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed ${focus}`}>
                                    <FontAwesomeIcon icon={faPlus} />
                                </button>
                            </div>

                            <button type="button" onClick={addItem}
                                disabled={adding || soldOut}
                                className={`flex-1 min-w-48 h-14 px-8 bg-black text-white font-semibold hover:bg-red-500 transition cursor-pointer disabled:opacity-50 disabled:hover:bg-black disabled:cursor-not-allowed ${focus}`}>
                                {soldOut ? "Hết hàng" : adding ? "Đang thêm…" : "Thêm vào giỏ hàng"}
                            </button>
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

                        <div className="flex items-center gap-5 mt-8 text-gray-500">
                            <span>Chia sẻ</span>
                            {[[faFacebookF, "Facebook"], [faTwitter, "Twitter"],
                            [faLinkedinIn, "LinkedIn"], [faPinterestP, "Pinterest"]].map(([icon, name]) => (
                                <button key={name} type="button" aria-label={`Chia sẻ lên ${name}`}
                                    className={`hover:text-red-500 transition cursor-pointer ${focus}`}>
                                    <FontAwesomeIcon icon={icon} />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Mô tả và đánh giá */}
                <div className="mt-16 lg:mt-24 max-w-3xl">
                    <div role="tablist" className="flex gap-8 border-b border-gray-300 mb-8">
                        <button type="button" role="tab" aria-selected={activeTab === "description"}
                            onClick={() => setActiveTab("description")} className={tab("description")}>
                            Mô tả
                        </button>
                        <button type="button" role="tab" aria-selected={activeTab === "review"}
                            onClick={() => setActiveTab("review")} className={tab("review")}>
                            Đánh giá (0)
                        </button>
                    </div>

                    {activeTab === "description" && (
                        <div role="tabpanel">
                            <p className="text-gray-600 leading-8 text-lg whitespace-pre-line">
                                {data.description || "Sản phẩm chưa có mô tả."}
                            </p>
                        </div>
                    )}

                    {activeTab === "review" && (
                        <div role="tabpanel">
                            <p className="text-gray-600 leading-8 text-lg">
                                Chưa có đánh giá nào cho {data.name}.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

const ProductDetailsPage = () => {
    const { id } = useParams();

    return id ? <ProductDetail key={id} id={id} /> : <NotFound />
}

export default ProductDetailsPage;

