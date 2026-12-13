import { useState } from "react";
import { createReview } from "../../services/orderService";
import useAccountAction from "../../hooks/useAccountAction";

const field = "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:border-red-500 focus:outline-none";

const PurchaseReview = ({ item }) => {
    const action = useAccountAction();
    const [created, setCreated] = useState(null);
    const [invalid, setInvalid] = useState("");

    const submit = (event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const rating = Number(fields.get("rating"));
        const title = String(fields.get("title") ?? "").trim();
        const content = String(fields.get("content") ?? "").trim();
        if (!Number.isInteger(rating) || rating < 1 || rating > 5 ||
            [...title].length > 255 || !content || [...content].length > 2000) {
            setInvalid("Chọn 1–5 sao, tiêu đề tối đa 255 và nội dung 1–2000 ký tự.");
            return;
        }
        setInvalid("");
        const body = { orders_items_id: Number(item.id), rating, title: title || null, content };
        action.run((token) => createReview(item.product_id, body, token), setCreated);
    };

    if (created) return <p role="status" className="mt-3 text-sm text-green-700">Đã gửi đánh giá mã {created.id}.</p>;

    return (
        <details className="mt-3">
            <summary className="cursor-pointer text-sm font-medium underline underline-offset-4 hover:text-red-500">
                Đánh giá {item.product_name}
            </summary>
            <form onSubmit={submit} className="mt-3">
                <fieldset disabled={action.busy || action.blocked} className="grid gap-3">
                    <label className="block text-sm text-gray-700">Số sao
                        <select name="rating" defaultValue="5" className={`${field} mt-1.5`}>
                            {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} sao</option>)}
                        </select>
                    </label>
                    <label className="block text-sm text-gray-700">Tiêu đề (không bắt buộc)
                        <input name="title" className={`${field} mt-1.5`} />
                    </label>
                    <label className="block text-sm text-gray-700">Nội dung đánh giá
                        <textarea name="content" required rows="3" className={`${field} mt-1.5`} />
                    </label>
                    <div>
                        <button type="submit"
                            className="rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50">
                            {action.busy ? "Đang gửi…" : "Gửi đánh giá"}
                        </button>
                    </div>
                </fieldset>
            </form>
            {(invalid || action.message) && <p role="alert" className="mt-3 text-sm text-red-600">{invalid || action.message}</p>}
            {action.blocked && <p className="mt-2 text-sm text-gray-600">Đọc lại đơn để đối chiếu. Mỗi dòng mua chỉ có một đánh giá.</p>}
        </details>
    );
};

export default PurchaseReview;
