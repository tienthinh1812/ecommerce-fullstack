import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Banner from "../components/common/Banner";
import RequestError from "../components/common/RequestError";
import StarRating from "../components/reviews/StarRating";
import ReviewEditModal from "../components/reviews/ReviewEditModal";
import ConfirmDialog from "../components/management/ConfirmDialog";
import useCommerceRequest from "../hooks/useCommerceRequest";
import useAccountAction from "../hooks/useAccountAction";
import { removeReview } from "../services/commerceService";
import { dateText } from "../utils/orderDisplay";
import { outlineButton, linkClass, badgeClass } from "../components/management/styles";

const Reviews = ({ page, go }) => {
    const { data, loading, error, retry } = useCommerceRequest("myReviews", null, page);
    const action = useAccountAction("Chưa xác nhận kết quả. Đọc lại danh sách đánh giá trước khi thao tác tiếp.");
    const [shown, setShown] = useState(null);
    const [editing, setEditing] = useState(null);
    const [removing, setRemoving] = useState(null);

    if (data && data !== shown) setShown(data);

    const reload = () => { action.reset(); retry(); };
    const confirmRemove = () => action.run((token) => removeReview(removing.id, token), () => {
        setRemoving(null);
        reload();
    });

    return (
        <>
            <div className="flex flex-wrap items-center gap-4">
                <button type="button" className={outlineButton} disabled={loading || action.busy} onClick={reload}>Đọc lại đánh giá</button>
            </div>
            {loading && !shown && <p role="status" className="mt-4 text-gray-500">Đang tải đánh giá…</p>}
            {error && <RequestError retry={retry} />}
            {!removing && action.message && <p role="alert" className="mt-4 text-red-600">{action.message}</p>}

            {shown && !error && (
                <>
                    {shown.items.length === 0 && (
                        <p className="py-8 text-gray-500">
                            {page === 1 ? "Bạn chưa có đánh giá nào. Đánh giá sản phẩm từ trang chi tiết đơn đã hoàn tất." : "Không có đánh giá trong trang này."}
                        </p>
                    )}
                    <ul className="mt-6 border-t border-gray-300">
                        {shown.items.map((review) => (
                            <li key={review.id} className="py-6 border-b border-gray-300">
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
                                    <div className="flex gap-3">
                                        <button type="button" className={outlineButton} disabled={action.busy || action.blocked}
                                            onClick={() => setEditing(review)}>Sửa</button>
                                        <button type="button" className={`${linkClass} cursor-pointer disabled:opacity-40`}
                                            disabled={action.busy || action.blocked}
                                            onClick={() => { action.reset(); setRemoving(review); }}>Xóa</button>
                                    </div>
                                </div>
                                {review.title && <p className="mt-2 font-semibold wrap-anywhere">{review.title}</p>}
                                <p className="mt-1 text-gray-700 whitespace-pre-line wrap-anywhere">{review.content}</p>
                                {review.moderation_reason && (
                                    <p className="mt-2 text-sm text-gray-600 wrap-anywhere">Lý do ẩn: {review.moderation_reason}</p>
                                )}
                                <Link to={`/products/${review.product_id}`} className={`${linkClass} mt-3 inline-block text-sm`}>
                                    Mở trang sản phẩm
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <nav aria-label="Phân trang đánh giá của tôi" className="flex flex-wrap items-center gap-4 mt-6">
                        <button type="button" className={outlineButton} disabled={action.busy || page === 1} onClick={() => go(page - 1)}>Trang trước</button>
                        <span>Trang {page}</span>
                        <button type="button" className={outlineButton} disabled={action.busy || !shown.pagination.has_next} onClick={() => go(page + 1)}>Trang sau</button>
                        {page > 1 && shown.items.length === 0 && (
                            <button type="button" className={outlineButton} disabled={action.busy} onClick={() => go(1)}>Về trang đầu</button>
                        )}
                    </nav>
                </>
            )}

            {editing && <ReviewEditModal key={editing.id} review={editing}
                onClose={() => setEditing(null)} onDone={() => { setEditing(null); reload(); }} />}
            {removing && (
                <ConfirmDialog title="Xóa đánh giá"
                    message={`Xóa đánh giá của bạn về "${removing.product_name}"? Sau khi xóa bạn có thể đánh giá lại từ đơn hàng đó.`}
                    confirmLabel="Xóa đánh giá" busy={action.busy} blocked={action.blocked}
                    error={action.message} onConfirm={confirmRemove}
                    onClose={() => { setRemoving(null); if (action.blocked) reload(); }} />
            )}
        </>
    );
};

const ReviewsPage = () => {
    const [params, setParams] = useSearchParams();
    const raw = params.get("page") ?? "1";
    const valid = /^[1-9]\d*$/.test(raw) && Number(raw) <= 1000000 &&
        params.getAll("page").length <= 1 && [...params.keys()].every((key) => key === "page");

    return (
        <>
            <Banner title="Đánh giá của tôi" />
            <div className="container py-10">
                {valid ? (
                    <Reviews page={Number(raw)} go={(page) => setParams({ page: String(page) })} />
                ) : (
                    <p role="alert" className="text-red-600">
                        URL không hợp lệ.{" "}
                        <button type="button" className={linkClass} onClick={() => setParams({})}>Về trang đầu</button>
                    </p>
                )}
            </div>
        </>
    );
};

export default ReviewsPage;
