import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { authError } from "../services/authService";
import { validateProfile } from "../utils/accountValidation";
import Banner from "../components/common/Banner";

const inputClass = "w-full h-14 border border-gray-300 mt-2 px-4 focus:outline-1 focus:border-red-500 disabled:bg-gray-100";

const Profile = () => {
  const { user, saveProfile } = useAuth();
  const [name, setName] = useState(user.full_name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setSaved(false);
    const body = { full_name: name.trim(), phone: phone.trim() || null };
    const invalid = validateProfile(body);
    if (invalid) return setError(invalid);
    setBusy(true);
    setError("");
    try {
      const profile = await saveProfile(body);
      if (!profile) return;
      setName(profile.full_name);
      setPhone(profile.phone ?? "");
      setSaved(true);
    } catch (failure) {
      setError(authError(failure));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Banner title="Hồ sơ cá nhân" />
      <div className="container py-16">
        <form onSubmit={submit} className="max-w-md mx-auto space-y-5">
          <label className="block">Email
            <input value={user.email} readOnly className={`${inputClass} bg-gray-100`} />
          </label>
          <label className="block">Họ tên *
            <input value={name} onChange={(e) => setName(e.target.value)}
              autoComplete="name" maxLength={100} required disabled={busy} className={inputClass} />
          </label>
          <label className="block">Điện thoại
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel" maxLength={16} disabled={busy} className={inputClass} />
          </label>
          {error && <p role="alert" className="text-red-500">{error}</p>}
          {saved && <p role="status" className="text-green-600">Đã lưu hồ sơ.</p>}
          <button type="submit" disabled={busy}
            className="w-full h-14 bg-black text-white uppercase font-bold hover:bg-red-500 transition disabled:opacity-60 cursor-pointer">
            {busy ? "Đang lưu…" : "Lưu hồ sơ"}
          </button>
        </form>
      </div>
    </>
  );
};

export default Profile;
