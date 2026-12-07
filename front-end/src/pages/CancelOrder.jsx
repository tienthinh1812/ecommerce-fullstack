import { useState } from "react";
import { cancelOrder } from "../../services/orderService";
import useAccountAction from "../../hooks/useAccountAction";
const CancelOrder = ({ id, refresh }) => {
    const action = useAccountAction();
    const [invalid, setInvalid] = useState("");
    const submit = (event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const reason = String(fields.get("reason") ?? "").trim();
        if (!reason || [...reason].length > 1000) {
            setInvalid("Lý do cần từ 1 đến 1000 ký tự.");
            return;
        }
        setInvalid("");
        action.run((token) => cancelOrder(id, reason, token), refresh);
    };
    return (
        <section>
            <h2>Yêu cầu hủy đơn</h2>
            <p>Đơn đủ điều kiện được hủy ngay và hoàn kho theo API.</p>
            <form onSubmit={submit}>
                <fieldset disabled={action.busy || action.blocked} className="order-form">
                    <label>Lý do hủy<textarea name="reason" required rows="2" /></label>
                    <label className="order-check">
                        <input type="checkbox" required />Tôi xác nhận hủy đơn này.
                    </label>
                    <button type="submit">{action.busy ? "Đang gửi..." : "Xác nhận hủy đơn"}</button>
                </fieldset>
            </form>
            {(invalid || action.message) && <p role="alert">{invalid || action.message}</p>}
            {action.blocked && <button type="button" onClick={refresh}>
                Đọc lại đơn trước khi thao tác tiếp
            </button>}
        </section>
    );
};
export default CancelOrder;