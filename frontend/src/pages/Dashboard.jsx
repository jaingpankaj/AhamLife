import { useState, useEffect } from "react";
import { api } from "../api/client";

const MOCK = {
  total_members: 4, upcoming_appointments: 5, missed_reminders: 1,
  total_prescriptions: 2, total_alerts: 3,
  next_appointment: { doctor: "Dr. Kiran Patel", specialty: "Pediatrician", date: "2025-05-08", time: "03:30 PM", member_name: "Aarav Sharma" },
  family_members: [
    { id: "1", name: "Arjun Sharma", relation: "Self", age: 38, avatar: "👨", alerts: 1, appointments: 2 },
    { id: "2", name: "Priya Sharma", relation: "Spouse", age: 35, avatar: "👩", alerts: 0, appointments: 1 },
    { id: "3", name: "Aarav Sharma", relation: "Son", age: 10, avatar: "👦", alerts: 2, appointments: 3 },
    { id: "4", name: "Diya Sharma", relation: "Daughter", age: 7, avatar: "👧", alerts: 0, appointments: 1 },
  ],
  recent_appointments: [
    { id: "a1", doctor: "Dr. Ramesh Nair", specialty: "Cardiologist", date: "2025-05-10", time: "10:30 AM", member_name: "Arjun Sharma", type: "Follow-up" },
    { id: "a4", doctor: "Dr. Kiran Patel", specialty: "Pediatrician", date: "2025-05-08", time: "03:30 PM", member_name: "Aarav Sharma", type: "Vaccination" },
    { id: "a3", doctor: "Dr. Sunita Iyer", specialty: "Gynecologist", date: "2025-05-12", time: "11:00 AM", member_name: "Priya Sharma", type: "Routine" },
  ],
  active_reminders: [
    { id: "r1", member_name: "Aarav Sharma", title: "Morning Vitamins", medicine: "Vitamin C + D3", time: "08:00 AM", missed: true },
    { id: "r2", member_name: "Arjun Sharma", title: "BP Medication", medicine: "Amlodipine 5mg", time: "07:30 AM", missed: false },
    { id: "r3", member_name: "Arjun Sharma", title: "Cholesterol Med", medicine: "Atorvastatin 10mg", time: "09:00 PM", missed: false },
    { id: "r4", member_name: "Priya Sharma", title: "Iron Supplement", medicine: "Ferrous Sulfate", time: "01:00 PM", missed: false },
  ],
};

const BP_DATA = [
  { label: "Apr 1", sys: 130, dia: 85 }, { label: "Apr 8", sys: 128, dia: 82 },
  { label: "Apr 15", sys: 125, dia: 80 }, { label: "Apr 22", sys: 122, dia: 79 },
  { label: "May 1", sys: 118, dia: 76 },  { label: "May 7", sys: 115, dia: 75 },
];

function MiniBarChart({ data, maxVal, color }) {
  return (
    <div className="chart-bar-group">
      {data.map((v, i) => (
        <div
          key={i}
          className="chart-bar"
          style={{ height: `${(v / maxVal) * 100}%`, background: color || "linear-gradient(to top, var(--teal), var(--teal-light))" }}
          title={v}
        />
      ))}
    </div>
  );
}

export default function Dashboard({ onNavigate }) {
  const [data, setData] = useState(MOCK);

  useEffect(() => {
    api.getDashboard().then(setData).catch(() => {});
  }, []);

  const missed = data.active_reminders?.filter(r => r.missed) || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Good Morning, Arjun 🌤️</h1>
          <p className="page-subtitle">Here's your family health overview for today · May 7, 2025</p>
        </div>
        <button className="btn btn-gold" onClick={() => onNavigate("prescriptions")}>
          📷 Scan Prescription
        </button>
      </div>

      {/* Missed reminder alert */}
      {missed.length > 0 && (
        <div className="alert-banner danger" style={{ marginBottom: 20 }}>
          <span style={{ fontSize: 24 }}>🔔</span>
          <div style={{ flex: 1 }}>
            <strong style={{ color: "var(--danger)" }}>Missed Reminder — </strong>
            {missed[0].member_name} missed <strong>{missed[0].medicine}</strong> at {missed[0].time}
          </div>
          <button className="btn btn-danger btn-sm" onClick={() => onNavigate("reminders")}>View Reminders</button>
        </div>
      )}

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card" onClick={() => onNavigate("family")} style={{ cursor: "pointer" }}>
          <div className="stat-label">Family Members</div>
          <div className="stat-value">{data.total_members}</div>
          <div className="stat-sub">Active profiles</div>
        </div>
        <div className="stat-card gold" onClick={() => onNavigate("appointments")} style={{ cursor: "pointer" }}>
          <div className="stat-label">Upcoming Appointments</div>
          <div className="stat-value">{data.upcoming_appointments}</div>
          <div className="stat-sub">Next: {data.next_appointment?.date}</div>
        </div>
        <div className="stat-card danger" onClick={() => onNavigate("reminders")} style={{ cursor: "pointer" }}>
          <div className="stat-label">Missed Reminders</div>
          <div className="stat-value">{data.missed_reminders}</div>
          <div className="stat-sub">Needs attention</div>
        </div>
        <div className="stat-card success" onClick={() => onNavigate("prescriptions")} style={{ cursor: "pointer" }}>
          <div className="stat-label">Prescriptions</div>
          <div className="stat-value">{data.total_prescriptions}</div>
          <div className="stat-sub">Active records</div>
        </div>
      </div>

      {/* Main grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 20, marginBottom: 20 }}>
        {/* Health Metrics */}
        <div className="card">
          <div className="section-title">📊 Health Metrics — Arjun</div>
          <div className="grid-2">
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "var(--muted)", marginBottom: 4 }}>Blood Pressure</div>
              <div style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 30, fontWeight: 700 }}>115<span style={{ fontSize: 16, color: "var(--muted)" }}>/75</span></div>
              <div style={{ fontSize: 12, color: "var(--teal)", marginBottom: 12 }}>✓ Healthy range, trending lower</div>
              <MiniBarChart data={BP_DATA.map(d => d.sys)} maxVal={140} />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--muted)", marginTop: 4 }}>
                {BP_DATA.map(d => <span key={d.label}>{d.label.split(" ")[1]}</span>)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, color: "var(--muted)", marginBottom: 4 }}>Heart Rate</div>
              <div style={{ fontFamily: "Cormorant Garamond, serif", fontSize: 30, fontWeight: 700 }}>69 <span style={{ fontSize: 14, color: "var(--muted)" }}>BPM</span></div>
              <div style={{ fontSize: 12, color: "var(--teal)", marginBottom: 12 }}>✓ Stable resting rate</div>
              <MiniBarChart data={[68, 72, 70, 74, 71, 69]} maxVal={90} color="linear-gradient(to top, var(--gold-dark), var(--gold-light))" />
            </div>
          </div>
          <div className="divider" />
          <div style={{ display: "flex", gap: 24, fontSize: 13 }}>
            <div><span style={{ color: "var(--muted)" }}>Weight: </span><strong>76.2 kg</strong></div>
            <div><span style={{ color: "var(--muted)" }}>BMI: </span><strong>23.4</strong></div>
            <div><span style={{ color: "var(--muted)" }}>Blood Group: </span><strong>O+</strong></div>
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="card">
          <div className="flex justify-between items-center mb-16">
            <div className="section-title" style={{ marginBottom: 0 }}>📅 Upcoming</div>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate("appointments")}>View All</button>
          </div>
          {data.recent_appointments?.map(a => (
            <div key={a.id} style={{ padding: "12px 0", borderBottom: "1px solid var(--sand)" }}>
              <div className="flex justify-between items-center">
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{a.doctor}</div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>{a.specialty} · {a.member_name}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: "var(--teal)" }}>{a.date}</div>
                  <div style={{ fontSize: 11, color: "var(--muted)" }}>{a.time}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Family Members + Reminders */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Family */}
        <div className="card">
          <div className="flex justify-between items-center mb-16">
            <div className="section-title" style={{ marginBottom: 0 }}>👨‍👩‍👧‍👦 Family</div>
            <button className="btn btn-primary btn-sm" onClick={() => onNavigate("family")}>Manage</button>
          </div>
          <div className="grid-2" style={{ gap: 12 }}>
            {data.family_members?.map(m => (
              <div key={m.id} className="member-card card-sm" style={{ padding: 14 }} onClick={() => onNavigate("family")}>
                {m.alerts > 0 && <div className="member-alerts">{m.alerts}</div>}
                <div style={{ fontSize: 28, marginBottom: 6 }}>{m.avatar}</div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{m.name}</div>
                <div style={{ fontSize: 11, color: "var(--muted)" }}>{m.relation} · Age {m.age}</div>
                <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                  <span className="badge badge-teal">{m.appointments} Appts</span>
                  {m.alerts > 0 && <span className="badge badge-danger">{m.alerts} Alerts</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reminders */}
        <div className="card">
          <div className="flex justify-between items-center mb-16">
            <div className="section-title" style={{ marginBottom: 0 }}>🔔 Reminders</div>
            <button className="btn btn-outline btn-sm" onClick={() => onNavigate("reminders")}>View All</button>
          </div>
          {data.active_reminders?.map(r => (
            <div key={r.id} className={`reminder-item ${r.missed ? "missed" : ""}`} style={{ marginBottom: 10, borderRadius: 10, padding: "10px 14px" }}>
              <div className="reminder-dot">💊</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{r.title}</div>
                <div style={{ fontSize: 12, color: "var(--muted)" }}>{r.member_name} · {r.time}</div>
              </div>
              {r.missed
                ? <span className="badge badge-danger">Missed</span>
                : <span className="badge badge-success">Active</span>
              }
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
