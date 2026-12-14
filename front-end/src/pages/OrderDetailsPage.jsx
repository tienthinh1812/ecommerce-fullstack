import { Link, useLocation, useParams } from "react-router-dom";
import useAccountRequest from "../hooks/useAccountRequest";
import { validProductId, priceText } from "../utils/catalogDisplay";
import { canCancel, isCompleted, orderLabel, paymentLabel, dateText }
    from "../utils/orderDisplay";
import Banner from "../components/common/Banner";
import RequestError from "../components/common/RequestError";

import PurchaseReview from "../components/orders/PurchaseReview";
import OrderPayment from "../components/payments/OrderPayment";
import NotFound from "./NotFound";
import CancelOrder from "../components/management/CancelOrder";
const OrderDetails = ({ id }) => {
    const { data, error, loading, retry } = useAccountRequest("order", id);
    const location = useLocation();
    if (loading) return <p role="status">Đang tải chi tiết đơn...</p>;
    if (error?.response?.status === 404) return <NotFound />;
    if (error) return <RequestError retry={retry} />;
    return (
        <>
            <Banner title="Chi tiết đơn hàng" />
            <div className="container my-10">
                <Link
                    to="/orders"
                    className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 transition hover:text-indigo-800 hover:underline hover:underline-offset-2"
                >
                    ← Về danh sách đơn
                </Link>

                {location.state?.created && (
                    <p
                        role="status"
                        className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-700"
                    >
                        Đã tạo đơn. Thông tin bên dưới là dữ liệu máy chủ.
                    </p>
                )}

                <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <p className="flex flex-wrap items-center gap-2 text-xs font-medium">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700">
                            {orderLabel(data.order_status)}
                        </span>
                        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-gray-700">
                            {paymentLabel(data.payment_status)}
                        </span>
                    </p>

                    <p className="mt-3 text-sm text-gray-500">
                        Ngày tạo{" "}
                        <span className="font-medium text-gray-700">
                            {dateText(data.created_at)}
                        </span>
                    </p>

                    <button
                        type="button"
                        onClick={retry}
                        className="mt-4 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    >
                        Đọc lại trạng thái đơn
                    </button>
                </div>

                <section className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-3 text-lg font-semibold text-gray-900">
                        Thông tin nhận hàng
                    </h2>

                    <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-gray-900">
                        <span>{data.recipient_name}</span>
                        <span className="text-gray-300">|</span>
                        <span className="text-gray-600">{data.phone}</span>
                    </p>

                    <p className="order-text mt-2 text-sm leading-relaxed text-gray-600">
                        {`${data.street_address}, ${data.ward}, ${data.district}, ${data.province}`}
                    </p>

                    {data.note && (
                        <p className="order-text mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                            <span className="font-medium">Ghi chú:</span> {data.note}
                        </p>
                    )}
                </section>

                <section className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-lg font-semibold text-gray-900">Sản phẩm đã đặt</h2>

                    <div className="space-y-3">
                        {data.items.map((item) => (
                            <article
                                key={item.id}
                                className="rounded-xl border border-gray-200 bg-gray-50 p-4"
                            >
                                <h3 className="text-sm font-semibold text-gray-900">
                                    {item.product_name}
                                </h3>

                                <p className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm text-gray-600">
                                    <span>
                                        {item.quantity} × {priceText(item.unit_price)}
                                    </span>
                                    <span className="text-base font-semibold text-indigo-600">
                                        = {priceText(item.subtotal)}
                                    </span>
                                </p>

                                {item.product_id && (
                                    <Link
                                        to={`/products/${item.product_id}`}
                                        className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-indigo-600 transition hover:text-indigo-800 hover:underline hover:underline-offset-2"
                                    >
                                        Xem sản phẩm và đánh giá →
                                    </Link>
                                )}

                                {isCompleted(data) && item.product_id && <PurchaseReview item={item} />}
                            </article>
                        ))}
                    </div>
                </section>

                <section className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-lg font-semibold text-gray-900">
                        Tổng tiền đã ghi nhận
                    </h2>

                    <div className="space-y-2 text-sm">
                        <p className="flex justify-between text-gray-600">
                            <span>Tạm tính</span>
                            <span className="font-medium text-gray-900">
                                {priceText(data.subtotal)}
                            </span>
                        </p>

                        <p className="flex justify-between text-gray-600">
                            <span>Vận chuyển</span>
                            <span className="font-medium text-gray-900">
                                {priceText(data.shipping_fee)}
                            </span>
                        </p>

                        <p className="flex justify-between text-gray-600">
                            <span>Giảm giá</span>
                            <span className="font-medium text-emerald-600">
                                {priceText(data.discount_amount)}
                            </span>
                        </p>

                        <p className="flex justify-between border-t border-dashed border-gray-200 pt-3 text-base font-semibold text-gray-900">
                            <span>Tổng đơn</span>
                            <span className="text-indigo-600">{priceText(data.total_amount)}</span>
                        </p>
                    </div>
                </section>

                <section className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 text-lg font-semibold text-gray-900">Lịch sử xử lý</h2>

                    <ol className="relative ml-2 border-l-2 border-gray-200">
                        {data.history.map((entry, index) => (
                            <li
                                key={`${entry.created_at}:${index}`}
                                className="relative pb-5 pl-6 last:pb-0"
                            >
                                <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-white bg-indigo-500 ring-1 ring-indigo-200" />

                                <p className="text-xs text-gray-500">{dateText(entry.created_at)}</p>

                                <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm font-medium text-gray-900">
                                    {entry.old_status && (
                                        <>
                                            <span className="text-gray-500">
                                                {orderLabel(entry.old_status)}
                                            </span>
                                            <span className="text-gray-400">→</span>
                                        </>
                                    )}
                                    <span className="text-indigo-600">{orderLabel(entry.new_status)}</span>
                                </p>

                                {entry.note && (
                                    <p className="order-text mt-1.5 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-600">
                                        {entry.note}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ol>
                </section>

                <OrderPayment id={id} refreshOrder={retry} />

                {canCancel(data) && <CancelOrder id={id} refresh={retry} />}
            </div>
        </>
    );
};
const OrderDetailsPage = () => {
    const { id } = useParams();
    return validProductId(id)
        ? <OrderDetails key={id} id={id} /> : <NotFound />;
};
export default OrderDetailsPage;