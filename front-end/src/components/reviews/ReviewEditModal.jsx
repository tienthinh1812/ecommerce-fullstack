import { useState } from "react";
import Modal from "../management/Modal";
import useAccountAction from "../../hooks/useAccountAction";
import { editReview } from "../../services/commerceService";
import { inputClass, areaClass, primaryButton, outlineButton } from "../management/styles";

const ReviewEditModal = ({ review, onClose, onDone }) => {
    const action = useAccountAction("Chưa xác nhận kết quả. Đọc lại danh sách đánh giá trước khi lưu lại.");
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
        action.run((token) => editReview(review.id, { rating, title: title || null, content }, token), () => onDone());
    };

    return (
        <Modal title="Sửa đánh giá" size="sm" locked={action.busy} onClose={onClose}>
            <p className="mb-4 font-medium wrap-anywhere">{review.product_name}</p>
            {review.status === "HIDDEN" && (
                <p className="mb-4 text-sm text-gray-600">Đánh giá đang bị ẩn. Sửa nội dung không làm đánh giá hiện lại; Quản lý sẽ quyết định.</p>
            )}
            <form onSubmit={submit}>
                <fieldset disabled={action.busy || action.blocked} className="grid gap-4">
                    <label className="block text-sm text-gray-500">Số sao
                        <select name="rating" defaultValue={review.rating} className={inputClass}>
                            {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} sao</option>)}
                        </select>
                    </label>
                    <label className="block text-sm text-gray-500">Tiêu đề (không bắt buộc)
                        <input name="title" defaultValue={review.title ?? ""} className={inputClass} />
                    </label>
                    <label className="block text-sm text-gray-500">Nội dung
                        <textarea name="content" rows="4" required defaultValue={review.content} className={areaClass} />
                    </label>
                </fieldset>
                {(invalid || action.message) && <p role="alert" className="mt-3 text-red-600">{invalid || action.message}</p>}
                <div className="flex flex-wrap justify-end gap-3 mt-6">
                    <button type="button" className={outlineButton} disabled={action.busy} onClick={onClose}>Hủy</button>
                    {action.blocked ? (
                        <button type="button" className={primaryButton} onClick={() => onDone()}>Đóng và tải lại</button>
                    ) : (
                        <button type="submit" className={primaryButton} disabled={action.busy}>
                            {action.busy ? "Đang lưu…" : "Lưu đánh giá"}
                        </button>
                    )}
                </div>
            </form>
        </Modal>
    );
};

export default ReviewEditModal;
