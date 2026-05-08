import { useState, useEffect } from "react";
import { api } from "../api/client";

const MOCK = [
  { id: "r1", member_id: "3", member_name: "Aarav Sharma", title: "Morning Vitamins", medicine: "Vitamin C + D3", time: "08:00 AM", frequency: "Daily", active: true, missed: true },
  { id: "r2", member_id: "1", member_name: "Arjun Sharma", title: "BP Medication", medicine: "Amlodipine 5mg", time: "07:30 AM", frequency: "Daily", active: true, missed: false },
  { id: "r3", member_id: "1", member_name: "Arjun Sharma", title: "Cholesterol Med", medicine: "Atorvastatin 10mg", time: "09:00 PM", frequency: "Daily", active: true, missed: false },
  { id: "r4", member_id: "2", member_name: "Priya Sharma", title: "Iron Supplement", medicine: "Ferrous Sulfate", time: "01:00 PM", frequency: "Daily", active: true, missed: false },
];

const MEMBERS = [
  { id: "1", name: "Arjun Sharma" }, { id: "2", name: "Priya Sharma" },
  { id: "3", name: "Aarav Sharma" }, { id: "4", name: "Diya Sharma" },
];

const FREQ = ["Daily", "Twice daily", "Weekly", "Monthly", "As needed"];

export default function Reminders() {
  const [reminders, setReminders] = useState(MOCK);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ member_id: "1", title: "", medicine: "", time: "", frequency: "Daily" });

  useEffect(() => { api.getReminders().then(setReminders).catch(() => {}); }, []);

  const addReminder = async () => {
    try {
      const r = await api.addReminder(form);
      setReminders(p => [...p, r]);
    } catch {
      const member = MEMBERS.find(m => m.id === form.member_id);
      setReminders(p => [...p, { ...form, id: Date.now().toString(), member_name: member?.name || "", active: true, missed: false }]);
    }
    setShowModal(false);
    setForm({ member_id: "1", title: "", medicine: "", time: "", frequency: "Daily" });
  };

  const dismiss = async (id) => {
    try { await api.dismissReminder(id); } catch {}
    setReminders(p => p.map(r => r.id === id ? { ...r, missed: false } : r));
  };

  const remove = async (id) => {
    try { await api.deleteReminder(id); } catch {}
    setReminders(p => p.filter(r => r.id !== id));
  };

  const missed = reminders.filter(r => r.missed);
  const active = reminders.filter(r => !r.missed);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reminders</h1>
          <p className="page-subtitle">Medicine & health reminders for the whole family</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Reminder</button>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3,1fr)", marginBottom: 24 }}>
        <div className="stat-card danger">
          <div className="stat-label">Missed Today</div>
          <div className="stat-value">{missed.length}</div>
          <div className="stat-sub">Need attention</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Reminders</div>
          <div className="stat-value">{active.length}</div>
          <div className="stat-sub">On schedule</div>
        </div>
        <div className="stat-card gold">
          <div className="stat-label">Total Reminders</div>
          <div className="stat-value">{reminders.length}</div>
          <div className="stat-sub">Across family</div>
        </div>
      </div>

      {/* Missed Section */}
      {missed.length > 0 && (
        <>
          <div className="section-title" style={{ marginBottom: 12 }}>
            <span style={{ color: "var(--danger)" }}>⚠️ Missed Reminders</span>
          </div>
          {missed.map(r => (
            <div key={r.id} className="reminder-item missed" style={{ marginBottom: 12, borderRadius: 12 }}>
              <div className="reminder-dot" style={{ background: "rgba(224,90,90,0.1)" }}>💊</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{r.title}</div>
                <div style={{ fontSize: 13, color: "var(--muted)" }}>{r.member_name} · {r.medicine}</div>
                <div style={{ fontSize: 12, color: "var(--danger)", fontWeight: 600 }}>Was due at {r.time}</div>
              </div>
              <div className="flex gap-8">
                <button className="btn btn-primary btn-sm" onClick={() => dismiss(r.id)}>✓ Dismiss</button>
                <button className="btn btn-sm" style={{ background: "var(--cream)", border: "1.5px solid var(--sand)", cursor: "pointer", borderRadius: 8, padding: "7px 14px", fontSize: 12 }} onClick={() => remove(r.id)}>🗑</button>
              </div>
            </div>
          ))}
          <div className="divider" />
        </>
      )}

      {/* Active Reminders */}
      <div className="section-title" style={{ marginBottom: 12 }}>🔔 Active Reminders</div>
      {active.map(r => (
        <div key={r.id} className="reminder-item" style={{ marginBottom: 12, borderRadius: 12 }}>
          <div className="reminder-dot">💊</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>{r.title}</div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>{r.member_name} · {r.medicine}</div>
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <span className="badge badge-teal">🕐 {r.time}</span>
              <span className="badge badge-muted">{r.frequency}</span>
            </div>
          </div>
          <button className="btn btn-sm" style={{ background: "var(--cream)", border: "1.5px solid var(--sand)", cursor: "pointer", borderRadius: 8, padding: "7px 14px", fontSize: 12 }} onClick={() => remove(r.id)}>🗑 Remove</button>
        </div>
      ))}

      {reminders.length === 0 && (
        <div style={{ textAlign: "center", padding: 60, color: "var(--muted)" }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔔</div>
          <div style={{ fontSize: 18, fontWeight: 600 }}>No reminders set</div>
          <div style={{ fontSize: 14 }}>Add a reminder to track medicine schedules</div>
        </div>
      )}

      {/* Add Reminder Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Add Reminder</h2>

            <div className="form-group">
              <label className="form-label">Family Member</label>
              <select className="form-select" value={form.member_id} onChange={e => setForm(f => ({ ...f, member_id: e.target.value }))}>
                {MEMBERS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Reminder Title</label>
              <input className="form-input" placeholder="e.g. Morning Vitamins" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
            </div>

            <div className="form-group">
              <label className="form-label">Medicine / Task</label>
              <input className="form-input" placeholder="e.g. Vitamin D 1000IU" value={form.medicine} onChange={e => setForm(f => ({ ...f, medicine: e.target.value }))} />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Time</label>
                <input className="form-input" type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Frequency</label>
                <select className="form-select" value={form.frequency} onChange={e => setForm(f => ({ ...f, frequency: e.target.value }))}>
                  {FREQ.map(fr => <option key={fr}>{fr}</option>)}
                </select>
              </div>
            </div>

            <div className="flex gap-8" style={{ marginTop: 16 }}>
              <button className="btn btn-primary w-full" onClick={addReminder}>Set Reminder</button>
              <button className="btn btn-outline" style={{ flexShrink: 0, padding: "10px 20px" }} onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
