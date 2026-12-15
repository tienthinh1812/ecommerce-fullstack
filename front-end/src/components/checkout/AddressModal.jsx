import { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { createAddress, updateAddress } from "../../services/addressesService";
import useAccountAction from "../../hooks/useAccountAction";

const initialForm = {
    recipient_name: "",
    phone: "",
    province: "",
    district: "",
    ward: "",
    street_address: "",
    is_default: false,
};

const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

function Field({ label, id, children }) {
    return (
        <div>
            <label htmlFor={id} className="mb-1 block text-sm font-medium text-gray-700">
                {label}
            </label>
            {children}
        </div>
    );
}

export default function AddressModal({ onClose, refresh, address = null }) {
    const action = useAccountAction();
    const [form, setForm] = useState(address || initialForm);

    useEffect(() => {
        const onKeyDown = (e) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKeyDown);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKeyDown);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const result = {
            recipient_name: form.recipient_name,
            phone: form.phone,
            province: form.province,
            district: form.district,
            ward: form.ward,
            street_address: form.street_address,
            is_default: form.is_default ? 1 : 0
        }
        if (address.id) {
            action.run((token) => updateAddress(result, address.id, token), () => {
                refresh();
                onClose();
            });
        } else {
            action.run((token) => createAddress(result, token), () => {
                refresh();
                onClose();
            });
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 z-1000"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="address-modal-title"
                className="max-h-full w-full max-w-md overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mb-4 flex items-center justify-between">
                    <h2 id="address-modal-title" className="text-lg font-semibold text-gray-900">
                        Thêm địa chỉ mới
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Đóng"
                        className="text-2xl leading-none text-gray-400 hover:text-gray-600"
                    >
                        &times;
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Field label="Họ tên người nhận" id="recipient_name">
                        <input id="recipient_name" name="recipient_name" type="text" required
                            value={form.recipient_name} onChange={handleChange} className={inputClass} />
                    </Field>

                    <Field label="Số điện thoại" id="phone">
                        <input id="phone" name="phone" type="tel" required
                            pattern="(0|\+84)[35789][0-9]{8}" placeholder="0901234567"
                            value={form.phone} onChange={handleChange} className={inputClass} />
                    </Field>

                    <Field label="Tỉnh / Thành phố" id="province">
                        <input id="province" name="province" type="text" required
                            value={form.province} onChange={handleChange} className={inputClass} />
                    </Field>

                    <Field label="Quận / Huyện" id="district">
                        <input id="district" name="district" type="text" required
                            value={form.district} onChange={handleChange} className={inputClass} />
                    </Field>

                    <Field label="Phường / Xã" id="ward">
                        <input id="ward" name="ward" type="text" required
                            value={form.ward} onChange={handleChange} className={inputClass} />
                    </Field>

                    <Field label="Địa chỉ cụ thể" id="street_address">
                        <input id="street_address" name="street_address" type="text" required
                            placeholder="Số nhà, tên đường..."
                            value={form.street_address} onChange={handleChange} className={inputClass} />
                    </Field>

                    <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input type="checkbox" name="is_default"
                            checked={form.is_default} onChange={handleChange}
                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                        Đặt làm địa chỉ mặc định
                    </label>
                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose}
                            className="flex-1 rounded-lg border border-gray-300 py-2.5 font-semibold text-gray-700 hover:bg-gray-50">
                            Hủy
                        </button>
                        <button type="submit"
                            className="flex-1 rounded-lg bg-blue-600 py-2.5 font-semibold text-white hover:bg-blue-700">
                            Lưu địa chỉ
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}