import { Link } from "react-router-dom";
import CheckoutForm from "../components/checkout/CheckoutForm";
import useAccountRequest from "../hooks/useAccountRequest";
import Banner from "../components/common/Banner";
const CheckoutPage = () => {
    const { data, error, loading, retry } = useAccountRequest("checkout");

    return (
        <>
            <Banner title="Thanh toán" />
            {loading && <p role="status">Đang kiểm tra giỏ và phương thức giao hàng...</p>}
            {data && (data.cart.can_checkout
                ? <CheckoutForm cart={data.cart} options={data.options} />
                : <p>Giỏ trống hoặc có sản phẩm không khả dụng.
                    {" "}
                    <Link to="/cart">Kiểm tra giỏ</Link>
                </p>
            )}
        </>
    );
};
export default CheckoutPage;