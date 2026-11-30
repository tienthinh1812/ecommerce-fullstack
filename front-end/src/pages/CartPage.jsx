import { Link } from "react-router-dom";
import Banner from "../components/common/Banner";
import CartItem from "../components/cart/CartItem";
import RequestError from "../components/common/RequestError";
import { priceText } from "../utils/priceText";
import useCart from "../hooks/useCart";
const CartPage = () => {
    const cart = useCart();
    const data = cart.data;
    const locked = cart.busy || cart.loading || Boolean(cart.error);

    return (
        <>
            <Banner title="Giỏ hàng" />
            <div className="container py-10">
                <Link to="/products" className="underline underline-offset-4 hover:text-red-500 transition">
                    Tiếp tục mua sắm
                </Link>
                {cart.message && <p role="status" className="mt-4 text-gray-600">{cart.message}</p>}
                {cart.loading && <p role="status" className="mt-4 text-gray-500">Đang tải giỏ hàng…</p>}
                {cart.error && <RequestError retry={cart.retry} message="Chưa tải được giỏ hàng." />}
                {data && data.items.length === 0 && (
                    <p className="py-10 text-center text-gray-500">Giỏ hàng đang trống.</p>
                )}
                {data && data.items.length > 0 && (
                    <>
                        <button type="button" disabled={locked} onClick={cart.retry}
                            className="mt-6 px-6 h-11 border border-gray-300 hover:bg-gray-100 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                            Cập nhật giá và tồn kho
                        </button>
                        <div aria-busy={locked} className="mt-2">
                            {data.items.map((item) => (
                                <CartItem key={`${item.id}:${item.quantity}`} item={item}
                                    busy={locked} mutate={cart.mutate} />
                            ))}
                        </div>
                        <section className="mt-8 pt-4 border-t-2 border-black">
                            <h2 className="text-gray-500">Tóm tắt giỏ hàng</h2>
                            <p className="text-3xl font-semibold mt-1">Tạm tính {priceText(data.subtotal)}</p>
                            <p className="mt-2 text-gray-500">
                                Chưa gồm phí vận chuyển. Giá được kiểm tra lại khi đặt hàng.
                            </p>
                            {!locked && data.can_checkout
                                ? <Link to="/checkout"
                                    className="inline-block mt-4 px-10 py-3 bg-black text-white hover:bg-red-500 transition">
                                    Chuyển Checkout
                                </Link>
                                : <p className="mt-4">
                                    Hãy cập nhật hoặc xóa sản phẩm không khả dụng và chờ tải xong trước khi tiếp tục.
                                </p>}
                        </section>
                    </>
                )}
            </div>
        </>
    );
};
export default CartPage;
