import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Family from "./pages/Family";
import Appointments from "./pages/Appointments";
import Prescriptions from "./pages/Prescriptions";
import Reminders from "./pages/Reminders";
import Login from "./pages/Login";
import { api } from "./api/client";
import { clearStoredToken, getStoredToken } from "./auth/storage";
import "./App.css";

export default function App() {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(() => !!getStoredToken());

  useEffect(() => {
    const onLogout = () => {
      setToken(null);
      setUser(null);
    };
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setBooting(false);
      return;
    }
    setBooting(true);
    api
      .me()
      .then(setUser)
      .catch(() => {
        clearStoredToken();
        setToken(null);
      })
      .finally(() => setBooting(false));
  }, [token]);

  const handleLoggedIn = () => setToken(getStoredToken());

  const handleLogout = () => {
    clearStoredToken();
    setToken(null);
    setUser(null);
  };

  const [page, setPage] = useState("dashboard");

  if (token && booting) {
    return <div className="login-loading">Loading your workspace…</div>;
  }

  if (!token) {
    return <Login onLoggedIn={handleLoggedIn} />;
  }

  const pages = {
    dashboard: <Dashboard onNavigate={setPage} />,
    family: <Family />,
    appointments: <Appointments />,
    prescriptions: <Prescriptions />,
    reminders: <Reminders />,
  };

  return (
    <div className="app-shell">
      <Sidebar
        active={page}
        onNavigate={setPage}
        user={user}
        onLogout={handleLogout}
      />
      <main className="main-content">{pages[page]}</main>
    </div>
  );
}
