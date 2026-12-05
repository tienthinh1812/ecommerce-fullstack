import { useEffect, useRef, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { authError } from "../services/authService";

const useAccountAction = (unknownMessage =
    "Chưa xác nhận kết quả. Hãy đọc lại dữ liệu trước khi gửi lại.") => {
    const { signOut } = useAuth();
    const active = useRef(false);
    const sending = useRef(false);
    const [busy, setBusy] = useState(false);
    const [blocked, setBlocked] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        active.current = true;
        return () => { active.current = false; };
    }, []);

    const run = async (operation, saved) => {
        if (sending.current || blocked) return;
        const token = sessionStorage.getItem("greenshop.accessToken");
        if (!token) { signOut(); return; }
        const current = () => active.current &&
            sessionStorage.getItem("greenshop.accessToken") === token;

        sending.current = true;
        setBusy(true);
        setMessage("");
        try {
            const data = await operation(token);
            if (current()) saved(data);
        } catch (error) {
            if (!current()) return;
            const status = error.response?.status;
            if (status === 401) { signOut(); return; }
            const unknown = !status || status >= 500;
            setMessage(unknown ? unknownMessage : authError(error));
            // 400 cho sửa đầu vào rồi gửi lại; các lỗi còn lại cần đọc lại dữ liệu.
            setBlocked(unknown || [403, 404, 409].includes(status));
        } finally {
            sending.current = false;
            if (current()) setBusy(false);
        }
    };

    const reset = () => {
        setBlocked(false);
        setMessage("");
    };

    return { run, busy, blocked, message, reset };
};

export default useAccountAction;
