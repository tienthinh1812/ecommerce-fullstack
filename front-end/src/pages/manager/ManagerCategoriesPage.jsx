import { useState } from "react";
import RequestError from "../../components/common/RequestError";
import Fields from "../../components/management/Fields";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { saveCategory, removeCategory } from "../../services/managementService";
import { categoryBody } from "../../utils/managementBody";
import { categoryStatusLabel, statusKey } from "../../utils/managementDisplay";
import { inputClass, primaryButton, outlineButton, linkClass } from "../../components/management/styles";

const definitions = [["name", "Tên danh mục"], ["slug", "Slug danh mục"]];

const CategoryEditor = ({ category, saved, action }) => {
    const [invalid, setInvalid] = useState("");
    const data = category ?? { status: "active" };

    const submit = (event) => {
        event.preventDefault();
        let body;
        try {
            body = categoryBody(event.currentTarget);
            setInvalid("");
        } catch (error) {
            setInvalid(error.message);
            return;
        }
        action.run((token) => saveCategory(category?.id ?? null, body, token), saved);
    };

    return (
        <form onSubmit={submit} className="max-w-xl mt-10">
            <fieldset disabled={action.busy || action.blocked} className="grid gap-5">
                <legend className="text-xl font-semibold mb-2">
                    {category ? "Sửa danh mục" : "Thêm danh mục"}
                </legend>
                <Fields definitions={definitions} data={data} />
                <label className="block text-sm text-gray-500">Trạng thái danh mục
                    <select name="status" defaultValue={statusKey(data.status)} className={inputClass}>
                        {["active", "inactive", "pending"].map((s) => (
                            <option key={s} value={s}>{categoryStatusLabel(s)}</option>
                        ))}
                    </select>
                </label>
                <div>
                    <button type="submit" className={primaryButton}>Lưu danh mục</button>
                </div>
            </fieldset>
            {invalid && <p role="alert" className="mt-4 text-red-600">{invalid}</p>}
        </form>
    );
};

const Categories = ({ categories, refresh }) => {
    const [selected, setSelected] = useState(null);
    const action = useAccountAction("Chưa xác nhận kết quả. Tải lại danh mục để kiểm tra.");

    const remove = (id) => {
        if (window.confirm("Xóa danh mục chưa được tham chiếu?")) {
            action.run((token) => removeCategory(id, token), () => {
                setSelected(null);
                refresh();
            });
        }
    };

    const saved = () => {
        setSelected(null);
        refresh();
    };

    return (
        <>
            <button type="button" className={outlineButton} disabled={action.busy}
                onClick={() => setSelected(null)}>Thêm danh mục mới</button>

            <div className="overflow-x-auto mt-6">
                <table className="w-full min-w-[32rem] text-left border-collapse">
                    <thead>
                        <tr className="border-b-2 border-black text-sm">
                            <th className="py-3 pr-3">Danh mục</th>
                            <th className="py-3 px-3">Trạng thái</th>
                            <th className="py-3 pl-3">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map((c) => (
                            <tr key={c.id} className="border-b border-gray-300">
                                <td className="py-3 pr-3 wrap-anywhere">
                                    <span className="block font-medium">{c.name}</span>
                                    <span className="block text-sm text-gray-500">{c.slug}</span>
                                </td>
                                <td className="py-3 px-3">{categoryStatusLabel(c.status)}</td>
                                <td className="py-3 pl-3 whitespace-nowrap">
                                    <button type="button" className={`${linkClass} cursor-pointer disabled:opacity-40`}
                                        disabled={action.busy} onClick={() => setSelected(c)}>Sửa</button>
                                    <button type="button" className={`${linkClass} ml-4 cursor-pointer disabled:opacity-40`}
                                        disabled={action.busy || action.blocked}
                                        onClick={() => remove(c.id)}>Xóa</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {categories.length === 0 && <p className="py-6 text-gray-500">Chưa có danh mục.</p>}

            {action.message && <p role="alert" className="mt-4 text-red-600">{action.message}</p>}
            <CategoryEditor key={selected?.id ?? "new"} category={selected} saved={saved} action={action} />
            <button type="button" className={`${outlineButton} mt-6`} disabled={action.busy}
                onClick={refresh}>Tải lại danh mục</button>
        </>
    );
};

const ManagerCategoriesPage = () => {
    const { data, loading, error, retry } = useAccountRequest("catalog");

    return (
        <>
            <h2 className="text-2xl font-semibold mb-6">Quản lý danh mục</h2>
            {loading && <p role="status" className="text-gray-500">Đang tải danh mục…</p>}
            {error && <RequestError retry={retry} />}
            {data && <Categories categories={data.categories} refresh={retry} />}
        </>
    );
};

export default ManagerCategoriesPage;
