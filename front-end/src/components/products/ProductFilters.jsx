import { useState } from "react";
import { readQuery } from "../../utils/discoveryQuery";

const fieldClass = "w-full h-12 border border-gray-300 mt-1 px-3 bg-white focus:outline-1 focus:border-red-500 disabled:bg-gray-100";

const ProductFilters = ({ query, categories, apply, categoriesLoading }) => {
    const [message, setMessage] = useState("");
    const selected = query.get("category") ?? "";
    const missing = selected && !categories.some((item) =>
        String(item.id) === selected);

    const submit = (event) => {
        event.preventDefault();
        const raw = new URLSearchParams(new FormData(event.currentTarget));
        raw.set("page", "1");
        try {
            apply(readQuery(raw));
            setMessage("");
        } catch (error) {
            setMessage(error.message);
        }
    };

    return (
        <form onSubmit={submit}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 py-6 border-y border-gray-300 mb-8">
            <label className="text-sm text-gray-500">Tìm tên hoặc SKU
                <input name="search" defaultValue={query.get("search") ?? ""} className={fieldClass} />
            </label>
            <label className="text-sm text-gray-500">Danh mục
                <select name="category" defaultValue={selected}
                    disabled={categoriesLoading} className={fieldClass}>
                    <option value="">Tất cả danh mục</option>
                    {missing && <option value={selected}>Danh mục ID {selected}</option>}
                    {categories.map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                    ))}
                </select>
            </label>
            <label className="text-sm text-gray-500">Giá từ
                <input name="minPrice" inputMode="decimal"
                    defaultValue={query.get("minPrice") ?? ""} className={fieldClass} />
            </label>
            <label className="text-sm text-gray-500">Giá đến
                <input name="maxPrice" inputMode="decimal"
                    defaultValue={query.get("maxPrice") ?? ""} className={fieldClass} />
            </label>
            <label className="text-sm text-gray-500">Sắp xếp
                <select name="sort" defaultValue={query.get("sort") ?? "newest"} className={fieldClass}>
                    <option value="newest">Mới nhất</option>
                    <option value="price_asc">Giá tăng dần</option>
                    <option value="price_desc">Giá giảm dần</option>
                    <option value="name_asc">Tên A đến Z</option>
                    <option value="name_desc">Tên Z đến A</option>
                </select>
            </label>
            <div className="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center gap-4">
                <button type="submit" disabled={categoriesLoading}
                    className="px-10 h-12 bg-black text-white hover:bg-red-500 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                    Áp dụng
                </button>
                <button type="button" onClick={() => apply(new URLSearchParams())}
                    className="underline underline-offset-4 hover:text-red-500 cursor-pointer">
                    Xóa bộ lọc
                </button>
                {message && <p role="alert" className="text-red-600">{message}</p>}
            </div>
        </form>
    );
};

export default ProductFilters;
