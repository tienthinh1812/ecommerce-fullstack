import { useEffect, useState } from "react";
import RequestError from "../common/RequestError";
import StarRating from "./StarRating";
import useRequest from "../../hooks/useRequest";
import { listProductReviews } from "../../services/commerceService";
import { dateText } from "../../utils/orderDisplay";
import { outlineButton } from "../management/styles";

const load = (productId, page, signal) =>
    listProductReviews(productId, page, signal);

const ProductReviews = ({ productId }) => {
    const [page, setPage] = useState(1);
    const { data, loading, error, retry } = useRequest(load, productId, page);

    useEffect(() => {
        setPage(1);
    }, [productId]);

    const count = Number(data?.summary?.count ?? 0);

    return (
        <div role="tabpanel">
            <div className="flex flex-wrap items-center gap-4">
                {data && (count === 0 ? (
                    <p className="text-gray-600">Chưa có đánh giá nào.</p>
                ) : (
                    <p className="flex items-center gap-3">
                        <span className="text-4xl font-bold tabular-nums">
                            {Number(data.summary.average).toFixed(1)}
                        </span>
                        <span>
                            <StarRating value={data.summary.average} />
                            <span className="block text-sm text-gray-500">
                                {count} đánh giá
                            </span>
                        </span>
                    </p>
                ))}
                <button
                    type="button"
                    className={outlineButton}
                    disabled={loading}
                    onClick={retry}
                >
                    Đọc lại đánh giá công khai
                </button>
            </div>

            {loading && !data && (
                <p role="status" className="mt-4 text-gray-500">
                    Đang tải đánh giá…
                </p>
            )}
            {error && <RequestError retry={retry} />}

            {data && !error && (
                <>
                    <ul className="mt-6 border-t border-gray-300">
                        {data.items.map((review) => (
                            <li key={review.id} className="py-5 border-b border-gray-300">
                                <div className="flex flex-wrap items-center gap-3">
                                    <StarRating value={review.rating} />
                                    <span className="text-sm text-gray-500">
                                        {dateText(review.created_at)}
                                    </span>
                                </div>
                                {review.title && (
                                    <h3 className="mt-2 font-semibold">{review.title}</h3>
                                )}
                                <p className="mt-2 text-gray-700 whitespace-pre-line wrap-anywhere">
                                    {review.content}
                                </p>
                            </li>
                        ))}
                    </ul>

                    {count > 0 && data.items.length === 0 && (
                        <p className="py-4 text-gray-500">
                            Không có đánh giá ở trang này.
                        </p>
                    )}

                    {(page > 1 || data.pagination.has_next) && (
                        <nav
                            aria-label="Phân trang đánh giá"
                            className="flex items-center gap-4 mt-6"
                        >
                            <button
                                type="button"
                                className={outlineButton}
                                disabled={page === 1 || loading}
                                onClick={() => setPage((value) => value - 1)}
                            >
                                Trang trước
                            </button>
                            <span>Trang {page}</span>
                            <button
                                type="button"
                                className={outlineButton}
                                disabled={!data.pagination.has_next || loading}
                                onClick={() => setPage((value) => value + 1)}
                            >
                                Trang sau
                            </button>
                        </nav>
                    )}
                </>
            )}
        </div>
    );
};

export default ProductReviews;
