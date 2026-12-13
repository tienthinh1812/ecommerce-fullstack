import { useState } from "react";
import Modal from "./Modal";
import StarRating from "../reviews/StarRating";
import useAccountAction from "../../hooks/useAccountAction";
import { moderateReview } from "../../services/commerceService";
import { inputClass, areaClass, primaryButton, outlineButton } from "./styles";

const ReviewModerationModal = ({ review, onClose, onDone }) => {
    const action = useAccountAction("Chưa xác nhận kết quả kiểm duyệt. Đọc lại danh sách trước khi thao tác tiếp.");
    const [invalid, setInvalid] = useState("");

    const submit = (event) => {
        event.preventDefault();
        const fields = new FormData(event.currentTarget);
        const status = fields.get("status");
        const reason = String(fields.get("reason") ?? "").trim();
        if (!["VISIBLE", "HIDDEN"].includes(status) ||
            (status === "HIDDEN" && (!reason || [...reason].length > 1000))) {
            setInvalid("Ẩn đánh giá cần lý do từ 1 đến 1000 ký tự.");
            return;
        }
        setInvalid("");
        const body = status === "HIDDEN" ? { status, reason } : { status };
        action.run((token) => moderateReview(review.id, body, token), () => onDone());
    };

    return (
        <Modal title={`Kiểm duyệt đánh giá ${review.id}`} size="sm" locked={action.busy} onClose={onClose}>
            <p className="font-medium wrap-anywhere">{review.product_name} <span className="text-gray-500">· Đơn {review.order_code}</span></p>
            <p className="mt-1"><StarRating value={review.rating} /></p>
            {review.title && <p className="mt-2 font-semibold wrap-anywhere">{review.title}</p>}
            <p className="mt-1 text-gray-700 whitespace-pre-line wrap-anywhere">{review.content}</p>

            <form onSubmit={submit} className="mt-6">
                <fieldset disabled={action.busy || action.blocked} className="grid gap-4">
                    <label className="block text-sm text-gray-500">Hiển thị
                        <select name="status" defaultValue={review.status} className={inputClass}>
                            <option value="VISIBLE">Công khai</option>
                            <option value="HIDDEN">Ẩn</option>
                        </select>
                    </label>
                    <label className="block text-sm text-gray-500">Lý do ẩn (bắt buộc khi ẩn)
                        <textarea name="reason" rows="3" defaultValue={review.moderation_reason ?? ""} className={areaClass} />
                    </label>
                </fieldset>
                {(invalid || action.message) && <p role="alert" className="mt-3 text-red-600">{invalid || action.message}</p>}
                <div className="flex flex-wrap justify-end gap-3 mt-6">
                    <button type="button" className={outlineButton} disabled={action.busy} onClick={onClose}>Hủy</button>
                    {action.blocked ? (
                        <button type="button" className={primaryButton} onClick={() => onDone()}>Đóng và tải lại</button>
                    ) : (
                        <button type="submit" className={primaryButton} disabled={action.busy}>
                            {action.busy ? "Đang lưu…" : "Lưu kiểm duyệt"}
                        </button>
                    )}
                </div>
            </form>
        </Modal>
    );
};

export default ReviewModerationModal;
