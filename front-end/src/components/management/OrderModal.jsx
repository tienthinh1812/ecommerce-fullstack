import { useState } from "react";
import RequestError from "../common/RequestError";
import PaymentHistory from "../payments/PaymentHistory";
import Modal from "./Modal";
import ConfirmDialog from "./ConfirmDialog";
import useCommerceRequest from "../../hooks/useCommerceRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { changeOrderStatus, collectCod, cancelManagerOrder, simulatePayment }
    from "../../services/commerceService";
import { priceText } from "../../utils/priceText";
import { orderLabel, paymentLabel, methodLabel, dateText } from "../../utils/orderDisplay";
import { inputClass, areaClass, primaryButton, outlineButton, dangerButton, badgeClass } from "./styles";

const nextStatus = {
    pending: ["confirmed", "Xác nhận đơn"],
    confirmed: ["shipping", "Bắt đầu giao hàng"],
    shipping: ["completed", "Hoàn tất đơn hàng"]
};
const low = (value) => String(value ?? "").toLowerCase();

const Section = ({ title, children }) => (
    <section className="mt-8">
        <h3 className="text-lg font-semibold mb-3">{title}</h3>
        {children}
    </section>
);

const Details = ({ order, pay, refresh, onChanged, onClose }) => {
    const action = useAccountAction("Chưa xác nhận kết quả. Hãy đọc lại đơn và giao dịch trước khi thao tác tiếp.");
    const [confirm, setConfirm] = useState(null);
    const [result, setResult] = useState("FAILED");
    const [reason, setReason] = useState("");
    const [invalid, setInvalid] = useState("");

    const oStatus = low(order.order_status);
    const pStatus = low(pay.payment_status);
    const method = String(pay.payment_method ?? "").toUpperCase();
    const session = pay.attempts.find((item) => low(item.status) === "pending" && item.transaction_code);
    const next = nextStatus[oStatus];
    const canCollect = method === "COD" && oStatus === "shipping" && ["pending", "failed"].includes(pStatus);
    const canSimulate = method === "SIMULATED" && oStatus === "pending" && session;
    const canCancel = ["pending", "confirmed"].includes(oStatus) && (!pStatus || ["pending", "failed"].includes(pStatus));

    const ask = (title, message, label, run) => { action.reset(); setConfirm({ title, message, label, run }); };

    const execute = () => action.run(confirm.run, () => {
        setConfirm(null);
        setReason("");
        refresh();
        onChanged();
    });

    const askCancel = () => {
        const text = reason.trim();
        if (!text || [...text].length > 1000) {
            setInvalid("Lý do hủy cần từ 1 đến 1000 ký tự.");
            return;
        }
        setInvalid("");
        ask("Hủy đơn hàng", `Hủy đơn ${order.order_code}? Kho được hoàn lại và các phiên thanh toán đang chờ bị đóng.`,
            "Hủy đơn", (token) => cancelManagerOrder(order.id, text, token));
    };

    return (
        <>
            <div className="flex flex-wrap items-center gap-3">
                <span className={badgeClass("muted")}>{orderLabel(order.order_status)}</span>
                <span className={badgeClass(pStatus === "success" ? "good" : pStatus === "failed" ? "bad" : "wait")}>
                    {paymentLabel(pay.payment_status)}
                </span>
                <span className="text-sm text-gray-500">{methodLabel(pay.payment_method)} · {dateText(order.created_at)}</span>
            </div>

            <Section title="Thông tin nhận hàng">
                <p className="font-medium">{order.recipient_name} · {order.phone}</p>
                <p className="text-gray-600 wrap-anywhere">
                    {`${order.street_address}, ${order.ward}, ${order.district}, ${order.province}`}
                </p>
            </Section>

            <Section title="Sản phẩm">
                <ul className="border-t border-gray-300">
                    {order.items.map((item) => (
                        <li key={item.id} className="flex flex-wrap justify-between gap-2 py-3 border-b border-gray-300">
                            <span className="wrap-anywhere">{item.product_name} × {item.quantity}</span>
                            <span className="tabular-nums">{priceText(item.subtotal)}</span>
                        </li>
                    ))}
                </ul>
                <p className="mt-3 text-right">Tổng đơn <strong>{priceText(order.total_amount)}</strong></p>
            </Section>

            <Section title="Giao dịch thanh toán">
                <PaymentHistory data={pay} />
            </Section>

            <Section title="Xử lý đơn">
                <div className="flex flex-wrap gap-3">
                    {next && (
                        <button type="button" className={primaryButton} disabled={action.busy || action.blocked}
                            onClick={() => ask(next[1], `Chuyển đơn ${order.order_code} sang "${orderLabel(next[0])}"?`,
                                "Xác nhận", (token) => changeOrderStatus(order.id, next[0], token))}>
                            {next[1]}
                        </button>
                    )}
                    {canCollect && (
                        <button type="button" className={outlineButton} disabled={action.busy || action.blocked}
                            onClick={() => ask("Ghi nhận thu tiền COD", "Chỉ xác nhận khi đã thu đủ tiền từ khách hàng.",
                                "Đã thu tiền", (token) => collectCod(order.id, token))}>
                            Ghi nhận đã thu tiền COD
                        </button>
                    )}
                </div>
                {!next && <p className="text-gray-500">Đơn ở trạng thái cuối, không còn bước tiếp theo.</p>}
                {action.message && !confirm && <p role="alert" className="mt-3 text-red-600">{action.message}</p>}
            </Section>

            {canSimulate && (
                <Section title="Cổng thanh toán mô phỏng">
                    <p className="text-sm text-gray-600 mb-3">
                        Chỉ dùng để thực hành, không thu tiền thật. Ghi kết quả cho phiên <strong>{session.transaction_code}</strong>.
                    </p>
                    <div className="flex flex-wrap items-end gap-3">
                        <label className="block text-sm text-gray-500">Kết quả mô phỏng
                            <select value={result} onChange={(event) => setResult(event.target.value)}
                                className={`${inputClass} w-48`} disabled={action.busy || action.blocked}>
                                <option value="FAILED">Thất bại</option>
                                <option value="SUCCESS">Thành công</option>
                            </select>
                        </label>
                        <button type="button" className={outlineButton} disabled={action.busy || action.blocked}
                            onClick={() => ask("Ghi kết quả mô phỏng",
                                `Ghi kết quả ${result === "SUCCESS" ? "THÀNH CÔNG" : "THẤT BẠI"} cho phiên ${session.transaction_code}?`,
                                "Gửi kết quả",
                                (token) => simulatePayment(order.id, session.transaction_code, result, token))}>
                            Gửi kết quả mô phỏng
                        </button>
                    </div>
                </Section>
            )}

            {canCancel && (
                <Section title="Hủy đơn">
                    <label className="block text-sm text-gray-500">Lý do hủy
                        <textarea rows="2" value={reason} onChange={(event) => setReason(event.target.value)}
                            className={areaClass} disabled={action.busy || action.blocked} />
                    </label>
                    {invalid && <p role="alert" className="mt-2 text-red-600">{invalid}</p>}
                    <button type="button" className={`${dangerButton} mt-3`} disabled={action.busy || action.blocked}
                        onClick={askCancel}>Hủy đơn hàng</button>
                </Section>
            )}

            <Section title="Lịch sử xử lý">
                <ol className="border-t border-gray-300">
                    {order.history.map((entry, index) => (
                        <li key={`${entry.created_at}:${index}`} className="py-3 border-b border-gray-300 text-sm">
                            <span className="text-gray-500">{dateText(entry.created_at)}</span>{" · "}
                            {entry.old_status ? `${orderLabel(entry.old_status)} → ` : ""}{orderLabel(entry.new_status)}
                            {entry.note && <span className="block text-gray-600">{entry.note}</span>}
                        </li>
                    ))}
                </ol>
            </Section>

            <div className="flex flex-wrap justify-end gap-3 mt-8 pt-6 border-t border-gray-300">
                <button type="button" className={outlineButton} disabled={action.busy}
                    onClick={() => { action.reset(); refresh(); }}>Đọc lại đơn</button>
                <button type="button" className={outlineButton} disabled={action.busy} onClick={onClose}>Đóng</button>
            </div>

            {confirm && (
                <ConfirmDialog title={confirm.title} message={confirm.message} confirmLabel={confirm.label}
                    busy={action.busy} blocked={action.blocked} error={action.message} onConfirm={execute}
                    onClose={() => { setConfirm(null); if (action.blocked) { action.reset(); refresh(); } }} />
            )}
        </>
    );
};

const OrderModal = ({ id, onClose, onChanged }) => {
    const order = useCommerceRequest("managerOrder", id);
    const pay = useCommerceRequest("managerPayment", id);
    const refresh = () => { order.retry(); pay.retry(); };
    const error = order.error ?? pay.error;
    const missing = error?.response?.status === 404;
    const ready = order.data && pay.data;

    return (
        <Modal title={order.data ? `Đơn ${order.data.order_code}` : "Chi tiết đơn hàng"} size="lg" onClose={onClose}>
            {!ready && !error && <p role="status" className="text-gray-500">Đang tải đơn hàng…</p>}
            {missing && (
                <div>
                    <p role="alert" className="text-red-600">Không tìm thấy đơn hàng.</p>
                    <button type="button" className={`${primaryButton} mt-4`} onClick={() => { onChanged(); onClose(); }}>
                        Đóng và tải lại danh sách
                    </button>
                </div>
            )}
            {error && !missing && <RequestError retry={refresh} />}
            {ready && !error && <Details order={order.data} pay={pay.data} refresh={refresh}
                onChanged={onChanged} onClose={onClose} />}
        </Modal>
    );
};

export default OrderModal;
