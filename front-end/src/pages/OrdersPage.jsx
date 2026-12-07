import { Link, useSearchParams } from "react-router-dom";
import useAccountRequest from "../hooks/useAccountRequest";
import { priceText } from "../utils/catalogDisplay";
import Banner from "../components/common/Banner";
const Orders = ({ page, go }) => {
    const { data, error, loading, retry } = useAccountRequest("orders", null, page);
    console.log(data);

    return (
        <>
            <Banner title="Danh sách đơn hàng" />
            <div className="container m-10">
                {loading && (
                    <p role="status" className="py-10 text-center text-sm text-gray-500">
                        Đang tải đơn hàng...
                    </p>
                )}

                {data && data.item.length === 0 && (
                    <p className="rounded-xl border border-dashed border-gray-300 bg-gray-50 py-10 text-center text-sm text-gray-500">
                        Trang này chưa có đơn hàng.
                    </p>
                )}

                <div className="space-y-4">
                    {data &&
                        data.item.map((order) => (
                            <article
                                key={order.id}
                                className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <h2 className="text-base font-semibold text-gray-900">
                                        <Link
                                            to={`/orders/${order.id}`}
                                            className="transition hover:text-indigo-600 hover:underline hover:underline-offset-2"
                                        >
                                            {order.order_code}
                                        </Link>
                                    </h2>
                                    <p className="whitespace-nowrap text-xs text-gray-500">
                                        {order.created_at}
                                    </p>
                                </div>

                                <p className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium">
                                    <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-indigo-700">
                                        {order.order_status}
                                    </span>
                                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-gray-700">
                                        {order.payment_status}
                                    </span>
                                </p>

                                <p className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-sm text-gray-600">
                                    <span>Tổng tiền</span>
                                    <span className="text-base font-semibold text-indigo-600">
                                        {priceText(order.total_amount)}
                                    </span>
                                </p>
                            </article>
                        ))}
                </div>

                {data && (
                    <nav
                        aria-label="Phân trang đơn hàng"
                        className="mt-6 flex flex-wrap items-center justify-center gap-3"
                    >
                        <button
                            type="button"
                            disabled={page === 1}
                            onClick={() => go(page - 1)}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                        >
                            Trang trước
                        </button>

                        <span className="min-w-20 text-center text-sm font-medium text-gray-700">
                            Trang {page}
                        </span>

                        <button
                            type="button"
                            disabled={!data.pagination.has_next || page >= 1000000}
                            onClick={() => go(page + 1)}
                            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-400"
                        >
                            Trang sau
                        </button>

                        {page > 1 && data.items.length === 0 && (
                            <button
                                type="button"
                                onClick={() => go(1)}
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:ring-offset-2"
                            >
                                Về trang đầu
                            </button>
                        )}
                    </nav>
                )}
            </div>
        </>
    );
};
const OrdersPage = () => {
    const [params, setParams] = useSearchParams();
    const raw = params.get("page") ?? "1";
    const valid = /^[1-9]\d*$/.test(raw) && Number(raw) <= 1000000 &&
        params.getAll("page").length <= 1 &&
        [...params.keys()].every((key) => key === "page");
    return (
        <>
            {valid ? <Orders page={Number(raw)}
                go={(page) => setParams({ page: String(page) })} />
                : <p role="alert">Số trang không hợp lệ.
                    <Link to="/orders">Về danh sách</Link></p>}
        </>
    );
};
export default OrdersPage;