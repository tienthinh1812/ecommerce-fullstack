import { useState } from "react";
import { createReview } from "../services/orderService";
import useAccountAction from "../hooks/useAccountAction";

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

        if (
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5 ||
            [...title].length > 255 ||
            !content ||
            [...content].length > 2000
        ) {
            setInvalid("Chọn 1–5 sao, tiêu đề tối đa 255 và nội dung 1–2000 ký tự.");
            return;
        }

        setInvalid("");
        const body = {
            orders_items_id: Number(item.id),
            rating,
            title: title || null,
            content
        };
        action.run((token) => createReview(item.product_id, body, token), setCreated);
    };

    if (created) {
        return <p role="status">Đã gửi đánh giá mã {created.id}.</p>;
    }

    return (
        <details className="purchase-review">
            <summary>Đánh giá {item.product_name}</summary>
            <form onSubmit={submit}>
                <fieldset disabled={action.busy || action.blocked} className="order-form">
                    <label>
                        Số sao
                        <select name="rating" defaultValue="5">
                            {[5, 4, 3, 2, 1].map((value) => (
                                <option key={value} value={value}>{value} sao</option>
                            ))}
                        </select>
                    </label>
                    <label>
                        Tiêu đề đánh giá
                        <input name="title" />
                    </label>
                    <label>
                        Nội dung đánh giá
                        <textarea name="content" required rows="3" />
                    </label>
                    <button type="submit">
                        {action.busy ? "Đang gửi..." : "Gửi đánh giá"}
                    </button>
                </fieldset>
            </form>
            {(invalid || action.message) && (
                <p role="alert">{invalid || action.message}</p>
            )}
            {action.blocked && (
                <p>Đọc lại đơn hoặc trang đánh giá sản phẩm để đối chiếu. Một dòng mua hàng chỉ có một đánh giá.</p>
            )}
        </details>
    );
};

export default PurchaseReview;
