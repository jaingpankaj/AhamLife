import { useState } from "react";
import { api, setStoredToken } from "../api/client";

export default function Login({ onLoggedIn }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "login") {
        const data = await api.login(email.trim(), password);
        setStoredToken(data.access_token);
        onLoggedIn();
      } else {
        const reg = await api.register({
          email: email.trim(),
          password,
          full_name: fullName.trim() || null,
        });
        setStoredToken(reg.access_token);
        onLoggedIn();
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card card">
        <div className="sidebar-logo" style={{ border: "none", padding: "0 0 20px", marginBottom: 8 }}>
          <div className="sidebar-logo-icon">🧘</div>
          <div className="sidebar-logo-text">
            <div className="brand-name">
              Aham<span>Life</span>
            </div>
            <div className="brand-sub">Sign in to continue</div>
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <button
            type="button"
            className={`btn btn-sm ${mode === "login" ? "btn-primary" : "btn-outline"}`}
            style={{ flex: 1 }}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            className={`btn btn-sm ${mode === "register" ? "btn-primary" : "btn-outline"}`}
            style={{ flex: 1 }}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={submit}>
          {mode === "register" && (
            <div className="form-group">
              <label className="form-label">Full name (optional)</label>
              <input
                className="form-input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                autoComplete="name"
              />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              required
              minLength={mode === "register" ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </div>

          {error && (
            <div
              className="alert-banner danger"
              style={{ marginBottom: 16, fontSize: 13 }}
            >
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary w-full" disabled={loading}>
            {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account & sign in"}
          </button>
        </form>

        <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 20, textAlign: "center" }}>
          Demo: <code style={{ fontSize: 11 }}>demo@ahamlife.local</code> /{" "}
          <code style={{ fontSize: 11 }}>changeme123</code>
        </p>
      </div>
    </div>
  );
}
