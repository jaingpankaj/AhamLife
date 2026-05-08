import { clearStoredToken, getStoredToken, setStoredToken } from "../auth/storage";

const base = import.meta.env.VITE_API_URL ?? "";

function mergeAuth(init = {}) {
  const headers = new Headers(init.headers || {});
  const t = getStoredToken();
  if (t) headers.set("Authorization", `Bearer ${t}`);
  if (
    !(init.body instanceof FormData) &&
    init.body !== undefined &&
    typeof init.body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  return { ...init, headers };
}

async function parseJson(res, invalidateSessionOn401) {
  if (res.status === 401 && invalidateSessionOn401) {
    clearStoredToken();
    window.dispatchEvent(new CustomEvent("auth:logout"));
  }
  if (!res.ok) {
    const text = await res.text();
    let detail = text;
    try {
      const j = JSON.parse(text);
      detail = j.detail ?? text;
      if (Array.isArray(detail)) detail = detail.map((e) => e.msg || e).join(", ");
    } catch {
      /* plain text */
    }
    throw new Error(typeof detail === "string" ? detail : JSON.stringify(detail));
  }
  const ct = res.headers.get("content-type");
  if (ct && ct.includes("application/json")) return res.json();
  return res.text();
}

/** Authenticated API calls (sends Bearer when token exists). */
async function authFetch(path, init = {}) {
  const hadToken = !!getStoredToken();
  const res = await fetch(`${base}${path}`, mergeAuth(init));
  return parseJson(res, hadToken);
}

/** Public endpoints (login/register): never invalidate session on 401. */
async function publicFetch(path, init = {}) {
  const res = await fetch(`${base}${path}`, init);
  return parseJson(res, false);
}

export { setStoredToken };

export const api = {
  login: (email, password) =>
    publicFetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }),

  register: (body) =>
    publicFetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),

  me: () => authFetch("/api/auth/me"),

  getDashboard: () => authFetch("/api/dashboard"),

  getFamily: () => authFetch("/api/family"),
  addMember: (form) =>
    authFetch("/api/family", {
      method: "POST",
      body: JSON.stringify({
        name: form.name,
        relation: form.relation,
        age: Number(form.age),
        blood_group: form.blood_group,
        avatar: form.avatar || "👤",
      }),
    }),
  deleteMember: (id) =>
    authFetch(`/api/family/${encodeURIComponent(id)}`, { method: "DELETE" }),

  getAppointments: (memberId) => {
    const q = memberId ? `?member_id=${encodeURIComponent(memberId)}` : "";
    return authFetch(`/api/appointments${q}`);
  },
  addAppointment: (form) =>
    authFetch("/api/appointments", {
      method: "POST",
      body: JSON.stringify({
        member_id: form.member_id,
        doctor: form.doctor,
        specialty: form.specialty,
        date: form.date,
        time: form.time,
        type: form.type,
        notes: form.notes || "",
        status: "upcoming",
      }),
    }),
  completeAppointment: (id) =>
    authFetch(`/api/appointments/${encodeURIComponent(id)}/complete`, { method: "PUT" }),
  updateNotes: (appointmentId, notes) =>
    authFetch(`/api/appointments/${encodeURIComponent(appointmentId)}/notes`, {
      method: "PUT",
      body: JSON.stringify({ appointment_id: appointmentId, notes }),
    }),

  getPrescriptions: (memberId) => {
    const q = memberId ? `?member_id=${encodeURIComponent(memberId)}` : "";
    return authFetch(`/api/prescriptions${q}`);
  },
  scanPrescription: (file) => {
    const fd = new FormData();
    fd.append("file", file);
    return authFetch("/api/prescriptions/scan", { method: "POST", body: fd });
  },

  getReminders: (memberId) => {
    const q = memberId ? `?member_id=${encodeURIComponent(memberId)}` : "";
    return authFetch(`/api/reminders${q}`);
  },
  addReminder: (form) =>
    authFetch("/api/reminders", {
      method: "POST",
      body: JSON.stringify(form),
    }),
  dismissReminder: (id) =>
    authFetch(`/api/reminders/${encodeURIComponent(id)}/dismiss`, { method: "PUT" }),
  deleteReminder: (id) =>
    authFetch(`/api/reminders/${encodeURIComponent(id)}`, { method: "DELETE" }),

  getMetrics: (memberId) => authFetch(`/api/metrics/${encodeURIComponent(memberId)}`),
};
