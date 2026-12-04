import { useState } from "react";
import RequestError from "../common/RequestError";
import SafeImage from "../common/SafeImage";
import Fields from "./Fields";
import ImageUpload from "./ImageUpload";
import Modal from "./Modal";
import useAccountRequest from "../../hooks/useAccountRequest";
import useAccountAction from "../../hooks/useAccountAction";
import { saveProduct } from "../../services/managementService";
import { productBody, splitImages } from "../../utils/managementBody";
import { productStatusLabel, categoryStatusLabel, statusKey } from "../../utils/managementDisplay";
import { inputClass, areaClass, primaryButton, outlineButton } from "./styles";

const mainFields = [
    ["sku", "SKU"], ["name", "Tên sản phẩm"],
    ["slug", "Slug (chữ thường không dấu, nối bằng dấu gạch)"],
    ["material", "Chất liệu"]
];
const priceFields = [
    ["price", "Giá bán (VD 2500000)", "decimal"],
    ["original_price", "Giá gốc (để trống nếu không giảm)", "decimal"],
    ["stock_quantity", "Tồn kho", "number"]
];

const ProductForm = ({ data, id, action, uploading, setUploading, onDone, onClose }) => {
    const product = data.product;
    const initial = product ?? { price: "0", original_price: "", stock_quantity: 0, status: "inactive" };
    const [images, setImages] = useState(product?.images.map((x) => x.image_url).join("\n") ?? "");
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
        action.run((token) => saveProduct(id, body, token), () => onDone());
    };

    return (
        <form onSubmit={submit}>
            <fieldset disabled={action.busy || action.blocked} className="grid gap-8 md:grid-cols-2">
                <div className="grid gap-5 content-start">
                    <Fields definitions={mainFields} data={initial} />
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Fields definitions={priceFields} data={initial} />
                    </div>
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
                    <label className="block text-sm text-gray-500">Mô tả (tối đa 500 ký tự)
                        <textarea name="description" rows="4" defaultValue={initial.description ?? ""} className={areaClass} />
                    </label>
                </div>

                <div className="grid gap-4 content-start">
                    <ImageUpload disabled={uploading || urls.length >= 10} setUploading={setUploading}
                        append={(url) => setImages((old) => old ? `${old}\n${url}` : url)} />
                    <label className="block text-sm text-gray-500">Bộ ảnh, mỗi dòng một URL (tối đa 10)
                        <textarea rows="5" value={images} className={areaClass}
                            onChange={(event) => setImages(event.target.value)} />
                    </label>
                    <p className="text-sm text-gray-500">
                        Ảnh đầu tiên là ảnh đại diện. Đổi thứ tự dòng để đổi thứ tự, xóa dòng để bỏ ảnh.
                    </p>
                    {urls.length > 0 && (
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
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
                </div>
            </fieldset>

            {(invalid || action.message) && (
                <p role="alert" className="mt-6 text-red-600">{invalid || action.message}</p>
            )}

            <div className="flex flex-wrap justify-end gap-3 mt-8 pt-6 border-t border-gray-300">
                <button type="button" className={outlineButton} disabled={action.busy || uploading}
                    onClick={onClose}>Hủy</button>
                {action.blocked ? (
                    <button type="button" className={primaryButton} onClick={() => onDone()}>
                        Đóng và tải lại bảng
                    </button>
                ) : (
                    <button type="submit" className={primaryButton} disabled={action.busy || uploading}>
                        {action.busy ? "Đang lưu…" : uploading ? "Đang tải ảnh…" : "Lưu sản phẩm"}
                    </button>
                )}
            </div>
        </form>
    );
};

// id === null: thêm mới. Số nguyên: sửa, đọc chi tiết quản lý trước khi hiện form.
const ProductModal = ({ id, onClose, onDone }) => {
    const { data, loading, error, retry } = useAccountRequest("editor", id);
    const action = useAccountAction("Chưa xác nhận kết quả. Hãy tải lại bảng sản phẩm trước khi lưu lại.");
    const [uploading, setUploading] = useState(false);
    const missing = error?.response?.status === 404;

    return (
        <Modal title={id === null ? "Thêm sản phẩm" : "Sửa sản phẩm"} size="lg"
            locked={action.busy || uploading} onClose={onClose}>
            {loading && <p role="status" className="text-gray-500">Đang tải dữ liệu…</p>}
            {missing && (
                <div>
                    <p role="alert" className="text-red-600">Không tìm thấy sản phẩm. Có thể đã bị xóa ở nơi khác.</p>
                    <button type="button" className={`${primaryButton} mt-4`} onClick={() => onDone()}>
                        Đóng và tải lại bảng
                    </button>
                </div>
            )}
            {error && !missing && <RequestError retry={retry} />}
            {data && (
                <ProductForm data={data} id={id} action={action} uploading={uploading}
                    setUploading={setUploading} onDone={onDone} onClose={onClose} />
            )}
        </Modal>
    );
};

export default ProductModal;
