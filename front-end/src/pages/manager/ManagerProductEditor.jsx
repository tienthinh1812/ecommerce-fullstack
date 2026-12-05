import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import RequestError from "../../components/common/RequestError";
import SafeImage from "../../components/common/SafeImage";
import Fields from "../../components/management/Fields";
import ImageUpload from "../../components/management/ImageUpload";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { saveProduct } from "../../services/managementService";
import { productBody, splitImages } from "../../utils/managementBody";
import { productStatusLabel, categoryStatusLabel, validId, statusKey } from "../../utils/managementDisplay";
import { inputClass, areaClass, primaryButton, linkClass } from "../../components/management/styles";
import NotFound from "../NotFound";

const definitions = [
    ["sku", "SKU"], ["name", "Tên sản phẩm"], ["slug", "Slug (chữ thường không dấu, nối bằng dấu gạch)"],
    ["price", "Giá bán (VD 2500000 hoặc 2500000.50)", "decimal"],
    ["original_price", "Giá gốc (để trống nếu không giảm giá)", "decimal"],
    ["material", "Chất liệu"],
    ["stock_quantity", "Tồn kho", "number"],
    ["description", "Mô tả (tối đa 500 ký tự)", "textarea"]
];

const ProductForm = ({ data, id }) => {
    const navigate = useNavigate();
    const action = useAccountAction("Chưa xác nhận kết quả. Kiểm tra bảng sản phẩm trước khi lưu lại.");
    const product = data.product;
    const initial = product ?? { price: "0", original_price: "", stock_quantity: 0, status: "inactive" };
    const [images, setImages] = useState(product?.images.map((x) => x.image_url).join("\n") ?? "");
    const [uploading, setUploading] = useState(false);
    const [invalid, setInvalid] = useState("");

    const urls = splitImages(images);

    const submit = (event) => {
        event.preventDefault();
        if (uploading) return;
        let body;
        try {
            body = productBody(event.currentTarget, images, product, data.categories);
            setInvalid("");
        } catch (error) {
            setInvalid(error.message);
            return;
        }
        action.run((token) => saveProduct(id, body, token), () => {
            navigate("/manager/products");
        });
    };

    return (
        <form onSubmit={submit} className="max-w-3xl">
            <fieldset disabled={action.busy || action.blocked} className="grid gap-5">
                <legend className="text-xl font-semibold mb-2">Thông tin sản phẩm</legend>
                <Fields definitions={definitions} data={initial} />

                <label className="block text-sm text-gray-500">Danh mục
                    <select name="categories_id" defaultValue={product?.categories_id ?? ""} className={inputClass}>
                        <option value="">Chọn danh mục</option>
                        {data.categories.map((c) => (
                            <option key={c.id} value={c.id}>{c.name} ({categoryStatusLabel(c.status)})</option>
                        ))}
                    </select>
                </label>

                <label className="block text-sm text-gray-500">Trạng thái
                    <select name="status" defaultValue={statusKey(initial.status)} className={inputClass}>
                        {["active", "inactive", "out_of_stock"].map((s) => (
                            <option key={s} value={s}>{productStatusLabel(s)}</option>
                        ))}
                    </select>
                </label>

                <ImageUpload disabled={uploading || urls.length >= 10} setUploading={setUploading}
                    append={(url) => setImages((old) => old ? `${old}\n${url}` : url)} />

                <label className="block text-sm text-gray-500">Bộ ảnh, mỗi dòng một URL (tối đa 10)
                    <textarea rows="5" value={images} className={areaClass}
                        onChange={(event) => setImages(event.target.value)} />
                </label>
                <p className="text-sm text-gray-500">
                    Ảnh đầu tiên là ảnh đại diện. Đổi thứ tự dòng để đổi thứ tự ảnh, xóa một dòng để bỏ ảnh.
                </p>
                {urls.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                        {urls.slice(0, 10).map((url, index) => (
                            <div key={`${index}:${url}`} className="relative aspect-square bg-gray-100">
                                <SafeImage value={url} alt={`Ảnh ${index + 1}`} className="w-full h-full object-contain" />
                                {index === 0 && (
                                    <span className="absolute top-1 left-1 bg-black text-white text-xs px-2 py-0.5">Đại diện</span>
                                )}
                            </div>
                        ))}
                    </div>
                )}

                <div>
                    <button type="submit" disabled={uploading} className={primaryButton}>
                        {action.busy ? "Đang lưu…" : "Lưu sản phẩm"}
                    </button>
                </div>
            </fieldset>

            {(invalid || action.message) && (
                <p role="alert" className="mt-4 text-red-600">{invalid || action.message}</p>
            )}
            <p className="mt-4">
                <Link to="/manager/products" className={linkClass}>Về bảng để kiểm tra hoặc hủy chỉnh sửa</Link>
            </p>
        </form>
    );
};

const Editor = ({ id }) => {
    const { data, loading, error, retry } = useAccountRequest("editor", id);

    if (loading) return <p role="status" className="text-gray-500">Đang tải dữ liệu form…</p>;
    if (error?.response?.status === 404) return <NotFound />;
    if (error) return <RequestError retry={retry} />;

    return (
        <>
            <h2 className="text-2xl font-semibold mb-6">
                {id === null ? "Thêm sản phẩm" : "Sửa sản phẩm"}
            </h2>
            <ProductForm data={data} id={id} />
        </>
    );
};

const ManagerProductEditor = () => {
    const { id } = useParams();
    return id === undefined || validId(id)
        ? <Editor key={id ?? "new"} id={id ?? null} />
        : <NotFound />;
};

export default ManagerProductEditor;
