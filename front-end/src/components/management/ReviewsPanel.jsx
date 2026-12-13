import { useState } from "react";
import RequestError from "../common/RequestError";
import StarRating from "../reviews/StarRating";
import ReviewModerationModal from "./ReviewModerationModal";
import useCommerceRequest from "../../hooks/useCommerceRequest";
import { dateText } from "../../utils/orderDisplay";
import { outlineButton, badgeClass } from "./styles";

const ReviewsPanel = () => {
    const [page, setPage] = useState(1);
    const { data, loading, error, retry } = useCommerceRequest("moderation", null, page);
    const [shown, setShown] = useState(null);
    const [selected, setSelected] = useState(null);

    if (data && data !== shown) setShown(data);

    const finished = () => { setSelected(null); retry(); };

    return (
        <>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <h2 className="text-2xl font-semibold">Kiểm duyệt đánh giá</h2>
                <button type="button" className={outlineButton} disabled={loading} onClick={retry}>Tải lại</button>
            </div>
            {loading && !shown && <p role="status" className="text-gray-500">Đang tải đánh giá…</p>}
            {error && <RequestError retry={retry} />}

            {shown && !error && (
                <>
                    {shown.items.length === 0 && <p className="py-6 text-gray-500">Không có đánh giá trong trang này.</p>}
                    <ul className="border-t border-gray-300">
                        {shown.items.map((review) => (
                            <li key={review.id} className="py-5 border-b border-gray-300">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="min-w-0 wrap-anywhere">
                                        <p className="font-medium">{review.product_name} <span className="text-gray-500">· Đơn {review.order_code}</span></p>
                                        <p className="mt-1 flex flex-wrap items-center gap-3">
                                            <StarRating value={review.rating} />
                                            <span className={badgeClass(review.status === "VISIBLE" ? "good" : "bad")}>
                                                {review.status === "VISIBLE" ? "Công khai" : "Đã ẩn"}
                                            </span>
                                            <span className="text-sm text-gray-500">{dateText(review.created_at)}</span>
                                        </p>
                                    </div>
                                    <button type="button" className={outlineButton} onClick={() => setSelected(review)}>Kiểm duyệt</button>
                                </div>
                                {review.title && <p className="mt-2 font-semibold wrap-anywhere">{review.title}</p>}
                                <p className="mt-1 text-gray-700 whitespace-pre-line wrap-anywhere">{review.content}</p>
                                {review.moderation_reason && (
                                    <p className="mt-2 text-sm text-gray-600 wrap-anywhere">Lý do ẩn: {review.moderation_reason}</p>
                                )}
                            </li>
                        ))}
                    </ul>
                    <nav aria-label="Phân trang kiểm duyệt" className="flex flex-wrap items-center gap-4 mt-6">
                        <button type="button" className={outlineButton} disabled={page === 1} onClick={() => setPage(page - 1)}>Trang trước</button>
                        <span>Trang {page}</span>
                        <button type="button" className={outlineButton} disabled={!shown.pagination.has_next} onClick={() => setPage(page + 1)}>Trang sau</button>
                        {page > 1 && shown.items.length === 0 && (
                            <button type="button" className={outlineButton} onClick={() => setPage(1)}>Về trang đầu</button>
                        )}
                    </nav>
                </>
            )}

            {selected && <ReviewModerationModal key={selected.id} review={selected}
                onClose={() => setSelected(null)} onDone={finished} />}
        </>
    );
};

export default ReviewsPanel;
