import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import BackToHome from "../components/BackToHome";
import { useAuth } from "../AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.username.trim(), form.password);
      const next = location.state?.from || "/";
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.response?.data?.error || "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="mb-6">
        <BackToHome />
      </div>
      <form
        onSubmit={onSubmit}
        className="bg-white border border-heritage-100 rounded-3xl shadow-sm p-6 space-y-4"
      >
        <h1 className="text-2xl font-serif font-bold text-heritage-900">
          Đăng nhập
        </h1>
        <p className="text-sm text-gray-500">
          Tài khoản mẫu: test / 123456 hoặc test2 / 7891011
        </p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <input
          value={form.username}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, username: e.target.value }))
          }
          placeholder="Username"
          className="w-full border border-gray-300 rounded-xl px-4 py-3"
          required
        />
        <input
          value={form.password}
          onChange={(e) =>
            setForm((prev) => ({ ...prev, password: e.target.value }))
          }
          type="password"
          placeholder="Password"
          className="w-full border border-gray-300 rounded-xl px-4 py-3"
          required
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-heritage-600 hover:bg-heritage-700 disabled:bg-heritage-300 text-white font-semibold rounded-xl"
        >
          {loading ? "Đang đăng nhập..." : "Đăng nhập"}
        </button>
      </form>
    </div>
  );
}
