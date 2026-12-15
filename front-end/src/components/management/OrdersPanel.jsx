import { useState } from "react";
import RequestError from "../common/RequestError";
import OrderModal from "./OrderModal";
import useCommerceRequest from "../../hooks/useCommerceRequest";
import { priceText } from "../../utils/priceText";
import { orderLabel, paymentLabel, dateText } from "../../utils/orderDisplay";
import { outlineButton, badgeClass } from "./styles";

const tone = { pending: "wait", confirmed: "muted", shipping: "muted", completed: "good", cancelled: "bad" };

const OrdersPanel = () => {
    const [page, setPage] = useState(1);
    const { data, loading, error, retry } = useCommerceRequest("managerOrders", null, page);

    const [shown, setShown] = useState(null);
    const [openId, setOpenId] = useState(null);
    if (data && data !== shown) setShown(data);

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-semibold">Quản lý đơn hàng</h2>
                <button type="button" className={outlineButton} disabled={loading} onClick={retry}>Tải lại</button>
            </div>
            {loading && !shown && <p role="status" className="text-gray-500">Đang tải đơn hàng…</p>}
            {error && <RequestError retry={retry} />}

            {shown && !error && (
                <>
                    {shown.items.length === 0 ? (
                        <p className="py-6 text-gray-500">Không có đơn hàng trong trang này.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[46rem] text-left border-collapse">
                                <thead>
                                    <tr className="border-b-2 border-black text-sm">
                                        <th className="py-3 pr-3">Đơn hàng</th>
                                        <th className="py-3 px-3">Người nhận</th>
                                        <th className="py-3 px-3">Tổng tiền</th>
                                        <th className="py-3 px-3">Trạng thái</th>
                                        <th className="py-3 pl-3 text-right">Thao tác</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {shown.items.map((order) => (
                                        <tr key={order.id} className="border-b border-gray-300">
                                            <td className="py-3 pr-3 wrap-anywhere">
                                                <span className="block font-medium">{order.order_code}</span>
                                                <span className="block text-sm text-gray-500">{dateText(order.created_at)}</span>
                                            </td>
                                            <td className="py-3 px-3">{order.recipient_name}</td>
                                            <td className="py-3 px-3 tabular-nums">{priceText(order.total_amount)}</td>
                                            <td className="py-3 px-3">
                                                <span className={badgeClass(tone[String(order.order_status).toLowerCase()])}>{orderLabel(order.order_status)}</span>
                                                <span className="block mt-1 text-sm text-gray-500">{paymentLabel(order.payment_status)}</span>
                                            </td>
                                            <td className="py-3 pl-3 text-right">
                                                <button type="button" className={outlineButton} onClick={() => setOpenId(order.id)}>Xử lý</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    <nav aria-label="Phân trang đơn hàng quản lý" className="flex flex-wrap items-center gap-4 mt-6">
                        <button type="button" className={outlineButton} disabled={page === 1} onClick={() => setPage(page - 1)}>Trang trước</button>
                        <span>Trang {page}</span>
                        <button type="button" className={outlineButton} disabled={!shown.pagination.has_next} onClick={() => setPage(page + 1)}>Trang sau</button>
                        {page > 1 && shown.items.length === 0 && (
                            <button type="button" className={outlineButton} onClick={() => setPage(1)}>Về trang đầu</button>
                        )}
                    </nav>
                </>
            )}

            {openId && <OrderModal key={openId} id={openId} onClose={() => setOpenId(null)} onChanged={retry} />}
        </>
    );
};

export default OrdersPanel;
