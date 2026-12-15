import { useEffect, useState } from "react";
import { Form, Link, useNavigate } from "react-router-dom";
import { createOrder } from "../../services/orderService";
import useAccountAction from "../../hooks/useAccountAction";
import checkoutBody from "../../utils/checkoutBody";
import { priceText } from "../../utils/catalogDisplay";
import { previewTotal } from "../../utils/orderDisplay";
import useAccountRequest from "../../hooks/useAccountRequest";
import { addToCart } from "../../services/cartService";
import AddressModal from "./AddressModal";
const CheckoutForm = ({ cart, options }) => {
    const { data, retry } = useAccountRequest("address");
    let address = data?.find((item) => item.is_default === 1);
    const navigate = useNavigate();
    const action = useAccountAction();
    const [shippingId, setShippingId] = useState("");
    const [invalid, setInvalid] = useState("");
    const [pickedId, setPickedId] = useState(null);
    let addressId = pickedId ?? address?.id ?? null;
    const [open, setOpen] = useState(false);
    const [updateAddress, setUpdateAddress] = useState(address);
    const shipping = options.shipping_methods.find((item) =>
        String(item.id) === shippingId);
    const payments = options.payment_methods.filter((item) =>
        ["COD", "SIMULATED"].includes(item.code));
    const [paymentMethod, setPaymentMethod] = useState("");
    const selectedPayment = payments.find((item) => item.code === paymentMethod);
    const submit = (event) => {
        event.preventDefault();
        if (!selectedPayment) {
            setInvalid("Hãy chọn phương thức thanh toán đang hoạt động.");
            return;
        }
        let body;
        try {
            body = checkoutBody(event.currentTarget, cart, shipping, selectedPayment.code);
            setInvalid("");
        } catch (error) {
            setInvalid(error.message);
            return;
        }

        action.run((token) => createOrder(body, token), (order) => {
            navigate(`/orders/${order.id}`, { replace: true, state: { created: true } });
        });
    };
    if (payments.length === 0 || options.shipping_methods.length === 0) {
        return <p role="alert">Chưa có vận chuyển hoặc thanh toán đang hoạt động.</p>;
    }

    return (
        <div className="container m-10">
            <form className="mt-10" onSubmit={submit}>
                <fieldset disabled={action.busy || action.blocked} className="order-form">
                    <legend className="text-3xl">Thông tin nhận hàng</legend>
                    <div className="w-full bg-white px-2.5">
                        {data && data.map((address) => {
                            const isDefault = addressId === address.id;
                            return (
                                <div key={address.id} className="flex gap-3 border-b border-[#e5e5e5] py-4 last:border-b-0">
                                    <div className="pt-0.5 flex">
                                        <input
                                            type="radio"
                                            name="address"
                                            value={address.id}
                                            checked={isDefault}
                                            onChange={() => setPickedId(address.id)}
                                            className="h-4.5 w-4.5 cursor-pointer
                                            appearance-none rounded-full border-2
                                            border-[#bdbdbd] bg-white
                                            checked:border-red-500
                                            checked:after:block
                                            checked:after:h-2
                                            checked:after:w-2
                                            checked:after:rounded-full
                                            checked:after:bg-red-500
                                            checked:after:content-['']
                                            checked:after:mx-auto
                                            checked:after:mt-0.75"
                                        />
                                    </div>
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                                                <span className="text-lg font-normal text-[#333]">
                                                    {address.recipient_name}
                                                </span>
                                                <span className="hidden h-5 border-l border-[#ccc] sm:block" />
                                                <span className="text-lg text-[#888]">
                                                    {address.phone}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="mt-1 text-xl leading-5 text-[#888]">
                                            <p>{`${address.street_address}, ${address.ward}, ${address.district}, ${address.province}`}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setOpen(true)
                                                setUpdateAddress(address)
                                            }}
                                            className="shrink-0 text-sm text-[#1677ff] hover:text-[#0958d9]" >
                                            Cập nhật
                                        </button>
                                    </div>

                                </div>
                            )
                        })
                        }
                    </div>
                    <div className="my-3">
                        <button type="button" onClick={() => { setOpen(true); setUpdateAddress({}) }}
                            className="inline-flex items-center gap-1 rounded-lg border border-dashed border-blue-600 px-4 py-2 text-sm font-semibold text-blue-600 transition-colors hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
                            + Thêm địa chỉ
                        </button>
                    </div>
                    <label className="mb-2 block text-sm text-gray-700">Vận chuyển
                        <select value={shippingId}
                            className="
                                w-full appearance-none
                                rounded-lg border border-gray-300
                                bg-white
                                px-4 py-3 pr-10
                                text-sm text-gray-700
                                shadow-sm
                                outline-none
                                transition-all duration-200
                                hover:border-gray-400
                                focus:border-blue-500
                                focus:ring-2 focus:ring-blue-100
                                cursor-pointer
                            "
                            required
                            onChange={(event) => setShippingId(event.target.value)}>
                            <option value="">Chọn phương thức</option>
                            {options.shipping_methods.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name} – {priceText(item.base_fee)}
                                </option>
                            ))}
                        </select>
                    </label>
                    {shipping && <p className="text-sm text-gray-500 italic">Dự kiến {shipping.estimated_days} ngày.</p>}
                    <label className="block">
                        <span className="mb-1.5 block text-sm font-medium text-gray-700">
                            Thanh toán
                        </span>
                        <select
                            aria-label="Thanh toán"
                            value={paymentMethod}
                            required
                            onChange={(event) => setPaymentMethod(event.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none"
                        >
                            <option value="">Chọn phương thức</option>
                            {payments.map((item) => (
                                <option key={item.code} value={item.code}>
                                    {item.name}{item.code === "SIMULATED" ? " (chỉ mô phỏng)" : ""}
                                </option>
                            ))}
                        </select>
                    </label>


                    <section className="mt-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">Kiểm tra đơn hàng</h2>
                        <ul className="divide-y divide-gray-100">
                            {cart.items.map((item) => (
                                <li
                                    className="flex items-start justify-between gap-4 py-3 text-sm"
                                    key={item.id}
                                >
                                    <span className="text-gray-700">
                                        {item.name}{" "}
                                        <span className="font-medium text-gray-500">× {item.quantity}</span>
                                    </span>
                                    <span className="whitespace-nowrap font-medium text-gray-900">
                                        {priceText(item.total_price)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm">
                            <p className="flex justify-between text-gray-600">
                                <span>Tạm tính</span>
                                <span className="font-medium text-gray-900">
                                    {priceText(cart.subtotal)}
                                </span>
                            </p>

                            <p className="flex justify-between text-gray-600">
                                <span>Phí giao hàng</span>
                                <span className="font-medium text-gray-900">
                                    {shipping ? priceText(shipping.base_fee) : "Chưa chọn"}
                                </span>
                            </p>

                            {shipping && (
                                <p className="flex justify-between border-t border-dashed border-gray-200 pt-3 text-base font-semibold text-gray-900">
                                    <span>Tổng dự kiến</span>
                                    <span className="text-indigo-600">
                                        {priceText(previewTotal(cart.subtotal, shipping.base_fee))}
                                    </span>
                                </p>
                            )}
                        </div>
                    </section>

                    <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700 transition hover:bg-gray-100">
                        <input
                            name="confirmed"
                            type="checkbox"
                            value="yes"
                            required
                            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-gray-300 text-indigo-600 focus:ring-2 focus:ring-indigo-200"
                        />
                        <span>Tôi đã kiểm tra sản phẩm, số lượng và thông tin nhận hàng.</span>
                    </label>

                    <button
                        type="submit"
                        disabled={!shipping}
                        className="mt-5 w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none"
                    >
                        {action.busy ? "Đang đặt hàng..." : "Xác nhận đặt hàng"}
                    </button>
                </fieldset>

                {(invalid || action.message) && (
                    <p
                        role="alert"
                        className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
                    >
                        {invalid || action.message}
                    </p>
                )}

                {action.blocked && (
                    <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm leading-relaxed text-amber-800">
                        Kiểm tra{" "}
                        <Link
                            to="/orders"
                            className="font-medium underline underline-offset-2 hover:text-amber-950"
                        >
                            lịch sử đơn
                        </Link>
                        , sau đó về{" "}
                        <Link
                            to="/cart"
                            className="font-medium underline underline-offset-2 hover:text-amber-950"
                        >
                            giỏ hàng
                        </Link>{" "}
                        để đối chiếu. Không gửi lại chỉ vì chưa nhận được phản hồi.
                    </p>
                )}
            </form>
            {open && <AddressModal onClose={() => setOpen(false)} refresh={retry} address={updateAddress} />}
        </div>
    );
};
export default CheckoutForm;