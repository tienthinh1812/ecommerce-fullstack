import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { uploadImage } from "../../services/managementService";

const ImageUpload = ({ append, disabled, setUploading }) => {
    const { signOut } = useAuth();
    const active = useRef(false);
    const sending = useRef(false);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        active.current = true;
        return () => { active.current = false; };
    }, []);

    const choose = async (event) => {
        const file = event.target.files[0];
        event.target.value = "";
        if (!file || sending.current || disabled) return;
        if (file.size > 5 * 1024 * 1024) {
            setMessage("Ảnh tối đa 5 MB.");
            return;
        }
        const token = sessionStorage.getItem("greenshop.accessToken");
        if (!token) { signOut(); return; }
        const current = () => active.current &&
            sessionStorage.getItem("greenshop.accessToken") === token;

        sending.current = true;
        setBusy(true);
        setUploading(true);
        setMessage("");
        try {
            const url = await uploadImage(file, token);
            if (current()) append(url);
        } catch (error) {
            if (!current()) return;
            if (error.response?.status === 401) { signOut(); return; }
            setMessage(error.response?.data?.message ??
                "Chưa nhận được URL ảnh. Tệp có thể đã lưu nhưng chưa gắn vào sản phẩm.");
        } finally {
            sending.current = false;
            if (current()) { setBusy(false); setUploading(false); }
        }
    };

    return (
        <div>
            <label className="block text-sm text-gray-500">Tải một ảnh JPEG, PNG hoặc WebP (tối đa 5 MB)
                <input type="file" accept="image/jpeg,image/png,image/webp"
                    disabled={disabled || busy} onChange={choose}
                    className="block mt-1 w-full text-base file:mr-4 file:h-10 file:px-4 file:border-0 file:bg-black file:text-white hover:file:bg-red-500 file:cursor-pointer" />
            </label>
            {busy && <p role="status" className="mt-2 text-gray-500">Đang tải ảnh…</p>}
            {message && <p role="alert" className="mt-2 text-red-600">{message}</p>}
        </div>
    );
};

export default ImageUpload;
