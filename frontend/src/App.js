import './App.css';
import { useEffect, useMemo, useState } from "react";

function App() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [me, setMe] = useState(() => {
    try {
      const raw = localStorage.getItem("me");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const isAuthed = useMemo(() => Boolean(token && me?.username), [token, me]);

  useEffect(() => {
    if (!token) {
      localStorage.removeItem("token");
      localStorage.removeItem("me");
      setMe(null);
    }
  }, [token]);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "login failed");
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("me", JSON.stringify(data.user));
      setToken(data.token);
      setMe(data.user);
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "login failed");
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    setToken("");
    setMe(null);
    setUsername("");
    setPassword("");
    setError("");
  }

  return (
    <div className="page">
      <div className="card">
        <div className="brand">
          <div className="brand-mark" aria-hidden />
          <div className="brand-text">
            <div className="brand-title">企业官网后台</div>
            <div className="brand-subtitle">Admin Console</div>
          </div>
        </div>

        {isAuthed ? (
          <div className="authed">
            <div className="authed-row">
              <div className="pill ok">已登录</div>
              <div className="authed-user">{me.username}</div>
            </div>
            <div className="hint">
              现在你已经完成了登录态示例；后续可以在请求头里带上
              <code> Authorization: Bearer {"{token}"} </code> 来访问受保护接口。
            </div>
            <button className="btn secondary" onClick={logout} type="button">
              退出登录
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="form">
            <label className="label">
              <div className="label-text">用户名</div>
              <input
                className="input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="请输入用户名"
              />
            </label>

            <label className="label">
              <div className="label-text">密码</div>
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="请输入密码"
              />
            </label>

            {error ? <div className="error">{error}</div> : null}

            <button className="btn" type="submit" disabled={loading}>
              {loading ? "登录中..." : "登录"}
            </button>

            <div className="footnote">
              后端接口：<code>POST /api/login</code>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default App;
