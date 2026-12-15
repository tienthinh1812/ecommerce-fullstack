import { useState } from "react";
import { cancelOrder } from "../services/orderService";
import useAccountAction from "../hooks/useAccountAction";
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
        <section className="mx-auto space-y-4 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div>
                <h2 className="text-xl font-semibold text-gray-900">Yêu cầu hủy đơn</h2>
                <p className="mt-1 text-sm text-gray-600">
                    Đơn đủ điều kiện được hủy ngay và hoàn kho theo API.
                </p>
            </div>

            <form onSubmit={submit}>
                <fieldset
                    disabled={action.busy || action.blocked}
                    className="space-y-4 disabled:opacity-60"
                >
                    <label className="block text-sm font-medium text-gray-700">
                        Lý do hủy
                        <textarea
                            name="reason"
                            required
                            rows="2"
                            className="mt-1 block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-900 shadow-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/30 disabled:cursor-not-allowed disabled:bg-gray-100"
                        />
                    </label>

                    <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                            type="checkbox"
                            required
                            className="h-4 w-4 rounded border-gray-300 text-red-600 focus:ring-red-500"
                        />
                        Tôi xác nhận hủy đơn này.
                    </label>

                    <button
                        type="submit"
                        className="w-full rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/50 disabled:cursor-not-allowed disabled:bg-red-300"
                    >
                        {action.busy ? "Đang gửi..." : "Xác nhận hủy đơn"}
                    </button>
                </fieldset>
            </form>

            {(invalid || action.message) && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                >
                    {invalid || action.message}
                </p>
            )}

            {action.blocked && (
                <button
                    type="button"
                    onClick={refresh}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-400/40"
                >
                    Đọc lại đơn trước khi thao tác tiếp
                </button>
            )}
        </section>
    );
};
export default CancelOrder;