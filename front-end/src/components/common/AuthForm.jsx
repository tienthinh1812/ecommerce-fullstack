import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { register, authError } from "../../services/authService";
import { validEmail, validPassword, validateProfile } from "../../utils/accountValidation";
import Banner from "../common/Banner";

const inputClass = "w-full h-14 border border-gray-300 mt-2 px-4 focus:outline-1 focus:border-red-500";

const AuthForm = ({ creating = false }) => {
    const { signIn } = useAuth();
    const { state } = useLocation();
    const navigate = useNavigate();
    const request = useRef(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const title = creating ? "Đăng ký" : "Đăng nhập";

    useEffect(() => () => request.current?.abort(), []);

    const submit = async (event) => {
        event.preventDefault();
        if (request.current) return;
        const fields = new FormData(event.currentTarget);
        const email = String(fields.get("email") ?? "").trim().toLowerCase();
        const password = String(fields.get("password") ?? "");
        const profile = {
            full_name: String(fields.get("full_name") ?? "").trim(),
            phone: String(fields.get("phone") ?? "").trim(),
        };

        const invalidProfile = creating ? validateProfile(profile, true) : "";
        if (invalidProfile) return setError(invalidProfile);
        if (!validEmail(email)) return setError("Email không đúng định dạng.");
        if (!validPassword(password)) {
            return setError("Mật khẩu cần ít nhất 8 ký tự và tối đa 72 byte UTF-8.");
        }
        if (creating && password !== fields.get("confirmPassword")) {
            return setError("Mật khẩu xác nhận chưa khớp.");
        }

        const controller = new AbortController();
        request.current = controller;
        setBusy(true);
        setError("");
        try {
            if (creating) {
                await register({ ...profile, email, password }, controller.signal);
                if (controller.signal.aborted) return;
                navigate("/login", {
                    replace: true,
                    state: { email, registered: true, returnTo: state?.returnTo },
                });
            } else {
                await signIn({ email, password }, controller.signal);
            }
        } catch (failure) {
            if (!controller.signal.aborted) setError(authError(failure));
        } finally {
            request.current = null;
            if (!controller.signal.aborted) setBusy(false);
        }
    };

    return (
        <>
            <Banner title={title} />
            <div className="container py-16">
                <form onSubmit={submit} className="max-w-md mx-auto space-y-5">
                    {!creating && state?.registered && (
                        <p role="status" className="text-green-600">
                            Tạo tài khoản thành công. Bạn có thể đăng nhập.
                        </p>
                    )}
                    {creating && (
                        <>
                            <label className="block">Họ tên *
                                <input name="full_name" autoComplete="name" maxLength={100} required className={inputClass} />
                            </label>
                            <label className="block">Điện thoại *
                                <input name="phone" type="tel" autoComplete="tel" maxLength={16} required className={inputClass} />
                            </label>
                        </>
                    )}
                    <label className="block">Email *
                        <input name="email" type="email" autoComplete="email"
                            defaultValue={state?.email ?? ""} maxLength={150} required className={inputClass} />
                    </label>
                    <label className="block">Mật khẩu *
                        <input name="password" type="password" minLength={8} required
                            autoComplete={creating ? "new-password" : "current-password"} className={inputClass} />
                    </label>
                    {creating && (
                        <label className="block">Nhập lại mật khẩu *
                            <input name="confirmPassword" type="password" autoComplete="new-password" required className={inputClass} />
                        </label>
                    )}
                    {error && <p role="alert" className="text-red-500">{error}</p>}
                    <button type="submit" disabled={busy}
                        className="w-full h-14 bg-black text-white uppercase font-bold hover:bg-red-500 transition disabled:opacity-60 cursor-pointer">
                        {busy ? "Đang gửi…" : title}
                    </button>
                    <p className="text-center">
                        <Link to={creating ? "/login" : "/register"} state={{ returnTo: state?.returnTo }}
                            className="hover:text-red-500 transition">
                            {creating ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Đăng ký"}
                        </Link>
                    </p>
                </form>
            </div>
        </>
    );
};

export default AuthForm;
