import { priceText } from "../../utils/priceText";
import { dateText, paymentLabel, orderLabel, attemptLabel, methodLabel } from "../../utils/orderDisplay";
import { badgeClass } from "../management/styles";

const tone = { pending: "wait", success: "good", failed: "bad", refunded: "muted" };

const PaymentHistory = ({ data }) => (
    <>
        <p className="text-sm text-gray-600">
            {methodLabel(data.payment_method)} · Đơn: {orderLabel(data.order_status)} · Thanh toán: {paymentLabel(data.payment_status)}
        </p>
        <p className="mt-1 text-sm text-gray-600">Tổng tiền của đơn <strong>{priceText(data.total_amount)}</strong></p>
        {data.attempts.length === 0 ? (
            <p className="mt-3 text-gray-500">Chưa có giao dịch.</p>
        ) : (
            <div className="overflow-x-auto mt-3">
                <table className="w-full min-w-[34rem] text-left border-collapse text-sm">
                    <thead>
                        <tr className="border-b-2 border-black">
                            <th className="py-2 pr-3">Mã giao dịch</th>
                            <th className="py-2 px-3">Số tiền</th>
                            <th className="py-2 px-3">Kết quả</th>
                            <th className="py-2 pl-3">Thời gian ghi nhận</th>
                        </tr>
                    </thead>
                    <tbody>
                        {data.attempts.map((item) => (
                            <tr key={item.id} className="border-b border-gray-300">
                                <td className="py-2 pr-3 wrap-anywhere">{item.transaction_code ?? "Chưa tạo phiên"}</td>
                                <td className="py-2 px-3 tabular-nums">{priceText(item.amount)}</td>
                                <td className="py-2 px-3"><span className={badgeClass(tone[String(item.status).toLowerCase()])}>{attemptLabel(item.status)}</span></td>
                                <td className="py-2 pl-3">{item.paid_at ? dateText(item.paid_at) : "Chưa có"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
    </>
);

export default PaymentHistory;
