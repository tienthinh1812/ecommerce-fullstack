import { useSearchParams } from "react-router-dom";
import Banner from "../components/common/Banner";
import ProductCard from "../components/common/ProductCard";
import RequestError from "../components/common/RequestError";
import ProductFilters from "../components/products/ProductFilters";
import { searchProducts, getCategories } from "../services/discoveryService";
import { readQuery } from "../utils/discoveryQuery";
import useRequest from "../hooks/useRequest";

const pageButton = "px-6 h-11 border border-gray-300 hover:bg-black hover:text-white transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-black";

const ProductResults = ({ query, apply }) => {
    const key = query.toString();
    const page = Number(query.get("page") ?? 1);
    const products = useRequest(searchProducts, key);
    const categories = useRequest(getCategories, null);
    const data = products.data;

    const go = (target) => {
        const next = new URLSearchParams(query);
        next.set("page", String(target));
        apply(next);
    };

    return (
        <>
            <ProductFilters key={key} query={query} apply={apply}
                categories={categories.data ?? []}
                categoriesLoading={categories.loading} />

            {categories.error && (
                <RequestError retry={categories.retry}
                    message="Chưa tải được danh mục. Các bộ lọc khác vẫn dùng được." />
            )}
            {products.loading && <p role="status" className="py-6 text-gray-500">Đang tìm sản phẩm…</p>}
            {products.error && <RequestError retry={products.retry} />}
            {data && <p className="mb-6 text-gray-500">Tìm thấy {data.pagination.total} sản phẩm.</p>}

            {data && data.data.length === 0 && (
                <section className="py-10 text-center">
                    <p>Không có sản phẩm ở trang này.</p>
                    {page > 1 && (
                        <button type="button" onClick={() => go(1)}
                            className="mt-4 px-8 h-11 bg-black text-white hover:bg-red-500 transition cursor-pointer">
                            Về trang đầu
                        </button>
                    )}
                    <p className="mt-4 text-gray-500">Thử đổi từ khóa hoặc xóa bộ lọc.</p>
                </section>
            )}

            {data && data.data.length > 0 && (
                <>
                    <div className="grid md:grid-cols-3 xl:grid-cols-4 xs:grid-cols-2 gap-6">
                        {data.data.map((product) => (
                            <ProductCard key={product.id} product={product} />
                        ))}
                    </div>
                    <nav aria-label="Phân trang sản phẩm"
                        className="flex items-center justify-center gap-4 mt-10">
                        <button type="button" className={pageButton}
                            disabled={!data.pagination.hasPreviousPage}
                            onClick={() => go(page - 1)}>Trang trước</button>
                        <span>Trang {page} / {data.pagination.totalPages}</span>
                        <button type="button" className={pageButton}
                            disabled={!data.pagination.hasNextPage || page >= 1000000}
                            onClick={() => go(page + 1)}>Trang sau</button>
                    </nav>
                </>
            )}
        </>
    );
};

const ProductsPage = () => {
    const [params, setParams] = useSearchParams();
    let query;
    let message;
    try {
        query = readQuery(params);
    } catch (error) {
        message = error.message;
    }

    return (
        <>
            <Banner title="Sản phẩm" />
            <div className="container py-10">
                {message ? (
                    <section className="py-10 text-center">
                        <p role="alert" className="text-red-600">{message}</p>
                        <button type="button" onClick={() => setParams({})}
                            className="mt-4 px-8 h-11 bg-black text-white hover:bg-red-500 transition cursor-pointer">
                            Xóa bộ lọc
                        </button>
                    </section>
                ) : <ProductResults query={query} apply={setParams} />}
            </div>
        </>
    );
};

export default ProductsPage;