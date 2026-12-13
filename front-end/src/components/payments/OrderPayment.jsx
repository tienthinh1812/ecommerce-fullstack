import useCommerceRequest from "../../hooks/useCommerceRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { createPayment } from "../../services/commerceService";
import RequestError from "../common/RequestError";
import PaymentHistory from "./PaymentHistory";
import { primaryButton, outlineButton } from "../management/styles";

const PaymentActions = ({ data, refresh }) => {
    const action = useAccountAction(
        "Chưa xác nhận phiên thanh toán. Đọc lại đơn và giao dịch trước khi thử tiếp.");
    const status = (value) => String(value ?? "").toLowerCase();
    const session = data.attempts.find((item) => status(item.status) === "pending" && item.transaction_code);
    const canPay = String(data.payment_method).toUpperCase() === "SIMULATED" &&
        status(data.order_status) === "pending" &&
        ["pending", "failed"].includes(status(data.payment_status));

    return (
        <>
            <PaymentHistory data={data} />
            {session && (
                <p role="status" className="mt-4 text-gray-700">
                    Phiên <strong>{session.transaction_code}</strong> đang chờ kết quả. Quản lý xác nhận trên cổng mô phỏng;
                    khách hàng không tự báo thành công.
                </p>
            )}
            {canPay && !session && (
                <button type="button" className={`${primaryButton} mt-4`}
                    disabled={action.busy || action.blocked}
                    onClick={() => action.run((token) => createPayment(data.order_id, token), refresh)}>
                    {action.busy ? "Đang tạo phiên…" : "Tạo phiên thanh toán mô phỏng"}
                </button>
            )}
            {String(data.payment_method).toUpperCase() === "COD" && (
                <p className="mt-4 text-gray-600">Thanh toán khi nhận hàng. Quản lý ghi nhận tiền đã thu khi giao thành công.</p>
            )}
            {action.message && <p role="alert" className="mt-3 text-red-600">{action.message}</p>}
            <div className="mt-4">
                <button type="button" className={outlineButton} disabled={action.busy}
                    onClick={() => { action.reset(); refresh(); }}>
                    Đọc lại đơn và giao dịch
                </button>
            </div>
        </>
    );
};

const OrderPayment = ({ id, refreshOrder }) => {
    const { data, loading, error, retry } = useCommerceRequest("payment", id);
    const refresh = () => { retry(); refreshOrder(); };

    return (
        <section className="mt-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-lg font-semibold text-gray-900">Giao dịch thanh toán</h2>
            {loading && !data && <p role="status" className="text-gray-500">Đang tải giao dịch…</p>}
            {error && <RequestError retry={retry} />}
            {data && <PaymentActions data={data} refresh={refresh} />}
        </section>
    );
};

export default OrderPayment;
