import { useState, useEffect } from "react";
import { api } from "../api/client";

const INITIAL = [
  { id: "1", name: "Arjun Sharma", relation: "Self", age: 38, blood_group: "O+", avatar: "👨", last_checked: "2025-05-01", alerts: 1, appointments: 2 },
  { id: "2", name: "Priya Sharma", relation: "Spouse", age: 35, blood_group: "A+", avatar: "👩", last_checked: "2025-04-28", alerts: 0, appointments: 1 },
  { id: "3", name: "Aarav Sharma", relation: "Son", age: 10, blood_group: "O+", avatar: "👦", last_checked: "2025-04-15", alerts: 2, appointments: 3 },
  { id: "4", name: "Diya Sharma", relation: "Daughter", age: 7, blood_group: "A+", avatar: "👧", last_checked: "2025-05-03", alerts: 0, appointments: 1 },
];

const AVATARS = ["👨","👩","👦","👧","👴","👵","🧑","👶"];
const RELATIONS = ["Self","Spouse","Son","Daughter","Father","Mother","Brother","Sister","Other"];
const BLOOD_GROUPS = ["A+","A-","B+","B-","O+","O-","AB+","AB-"];

export default function Family() {
  const [members, setMembers] = useState(INITIAL);
  const [showModal, setShowModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ name: "", relation: "Self", age: "", blood_group: "O+", avatar: "👤" });

  useEffect(() => { api.getFamily().then(setMembers).catch(() => {}); }, []);

  const handleAdd = async () => {
    try {
      const m = await api.addMember(form);
      setMembers(prev => [...prev, m]);
    } catch {
      const m = { ...form, id: Date.now().toString(), alerts: 0, appointments: 0, last_checked: new Date().toISOString().split("T")[0] };
      setMembers(prev => [...prev, m]);
    }
    setShowModal(false);
    setForm({ name: "", relation: "Self", age: "", blood_group: "O+", avatar: "👤" });
  };

  const handleDelete = async (id) => {
    try { await api.deleteMember(id); } catch {}
    setMembers(prev => prev.filter(m => m.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Family Members</h1>
          <p className="page-subtitle">Manage health profiles for all family members</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Member</button>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        {members.map(m => (
          <div
            key={m.id}
            className={`member-card ${selected?.id === m.id ? "selected" : ""}`}
            onClick={() => setSelected(m)}
          >
            {m.alerts > 0 && <div className="member-alerts">{m.alerts}</div>}
            <div className="member-avatar" style={{ fontSize: 32 }}>{m.avatar}</div>
            <div className="member-name">{m.name}</div>
            <div className="member-relation">{m.relation} · Age {m.age}</div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
              <span className="badge badge-muted">🩸 {m.blood_group}</span>
              {m.alerts > 0 && <span className="badge badge-danger">⚠ {m.alerts} alerts</span>}
              <span className="badge badge-teal">📅 {m.appointments} appts</span>
            </div>
            <div style={{ fontSize: 11, color: "var(--muted)" }}>Last checked: {m.last_checked}</div>
            <button
              className="btn btn-sm"
              style={{ marginTop: 12, width: "100%", background: "var(--sand)", color: "var(--muted)", border: "none" }}
              onClick={e => { e.stopPropagation(); handleDelete(m.id); }}
            >Remove</button>
          </div>
        ))}

        {/* Add new card */}
        <div
          className="member-card"
          style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", border: "2px dashed var(--teal-light)", background: "rgba(42,157,143,0.03)", cursor: "pointer" }}
          onClick={() => setShowModal(true)}
        >
          <div style={{ fontSize: 36, color: "var(--teal-light)", marginBottom: 8 }}>+</div>
          <div style={{ fontWeight: 600, color: "var(--teal)" }}>Register New</div>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>Add a family member</div>
        </div>
      </div>

      {/* Member detail panel */}
      {selected && (
        <div className="card">
          <div className="flex justify-between items-center" style={{ marginBottom: 20 }}>
            <div className="flex items-center gap-12">
              <div style={{ fontSize: 52 }}>{selected.avatar}</div>
              <div>
                <h2 style={{ fontSize: 28, fontFamily: "Cormorant Garamond, serif" }}>{selected.name}</h2>
                <div style={{ color: "var(--muted)", fontSize: 14 }}>{selected.relation} · Age {selected.age} · Blood Group {selected.blood_group}</div>
              </div>
            </div>
            <button onClick={() => setSelected(null)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "var(--muted)" }}>✕</button>
          </div>

          <div className="grid-3">
            <div className="stat-card">
              <div className="stat-label">Appointments</div>
              <div className="stat-value">{selected.appointments}</div>
              <div className="stat-sub">Scheduled</div>
            </div>
            <div className="stat-card danger">
              <div className="stat-label">Active Alerts</div>
              <div className="stat-value">{selected.alerts}</div>
              <div className="stat-sub">Needs attention</div>
            </div>
            <div className="stat-card success">
              <div className="stat-label">Last Checked</div>
              <div className="stat-value" style={{ fontSize: 20 }}>{selected.last_checked}</div>
              <div className="stat-sub">Medical visit</div>
            </div>
          </div>

          {selected.alerts > 0 && (
            <div className="alert-banner" style={{ marginTop: 16 }}>
              <span style={{ fontSize: 20 }}>⚠️</span>
              <div>
                <strong>Active Alert: </strong>
                {selected.name === "Aarav Sharma"
                  ? "Aarav missed morning Vitamin C & D3 supplement today. Vaccination due this week."
                  : "Check recent health metrics for anomalies."}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Member Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Add Family Member</h2>

            <div className="form-group">
              <label className="form-label">Choose Avatar</label>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                {AVATARS.map(a => (
                  <button
                    key={a}
                    onClick={() => setForm(f => ({ ...f, avatar: a }))}
                    style={{ fontSize: 28, background: form.avatar === a ? "var(--teal-light)" : "var(--cream)", border: "2px solid", borderColor: form.avatar === a ? "var(--teal)" : "var(--sand)", borderRadius: 10, padding: "6px 10px", cursor: "pointer" }}
                  >{a}</button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" placeholder="e.g. Ravi Sharma" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Relation</label>
                <select className="form-select" value={form.relation} onChange={e => setForm(f => ({ ...f, relation: e.target.value }))}>
                  {RELATIONS.map(r => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input className="form-input" type="number" placeholder="Age" value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Blood Group</label>
              <select className="form-select" value={form.blood_group} onChange={e => setForm(f => ({ ...f, blood_group: e.target.value }))}>
                {BLOOD_GROUPS.map(b => <option key={b}>{b}</option>)}
              </select>
            </div>

            <div className="flex gap-8" style={{ marginTop: 24 }}>
              <button className="btn btn-primary w-full" onClick={handleAdd}>Add Member</button>
              <button className="btn btn-outline" style={{ flexShrink: 0, padding: "10px 20px" }} onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
