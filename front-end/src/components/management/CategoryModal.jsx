import { useState } from "react";
import Fields from "./Fields";
import Modal from "./Modal";
import { saveCategory } from "../../services/managementService";
import { categoryBody } from "../../utils/managementBody";
import { categoryStatusLabel, statusKey } from "../../utils/managementDisplay";
import { inputClass, primaryButton, outlineButton } from "./styles";

const definitions = [["name", "Tên danh mục"], ["slug", "Slug (chữ thường không dấu, nối bằng dấu gạch)"]];

// category === null: thêm mới. action dùng chung với trang để chặn thao tác chồng nhau.
const CategoryModal = ({ category, action, onClose, onDone }) => {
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
        action.run((token) => saveCategory(category?.id ?? null, body, token), () => onDone());
    };

    return (
        <Modal title={category ? "Sửa danh mục" : "Thêm danh mục"} size="sm"
            locked={action.busy} onClose={onClose}>
            <form onSubmit={submit}>
                <fieldset disabled={action.busy || action.blocked} className="grid gap-5">
                    <Fields definitions={definitions} data={data} />
                    <label className="block text-sm text-gray-500">Trạng thái
                        <select name="status" defaultValue={statusKey(data.status)} className={inputClass}>
                            {["active", "inactive", "pending"].map((s) => (
                                <option key={s} value={s}>{categoryStatusLabel(s)}</option>
                            ))}
                        </select>
                    </label>
                </fieldset>

                {(invalid || action.message) && (
                    <p role="alert" className="mt-4 text-red-600">{invalid || action.message}</p>
                )}

                <div className="flex flex-wrap justify-end gap-3 mt-6">
                    <button type="button" className={outlineButton} disabled={action.busy} onClick={onClose}>Hủy</button>
                    {action.blocked ? (
                        <button type="button" className={primaryButton} onClick={() => onDone()}>
                            Đóng và tải lại danh mục
                        </button>
                    ) : (
                        <button type="submit" className={primaryButton} disabled={action.busy}>
                            {action.busy ? "Đang lưu…" : "Lưu danh mục"}
                        </button>
                    )}
                </div>
            </form>
        </Modal>
    );
};

export default CategoryModal;
