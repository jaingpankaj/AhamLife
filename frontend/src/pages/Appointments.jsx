import { useState, useEffect } from "react";
import { api } from "../api/client";

const MOCK_APPTS = [
  { id: "a1", member_id: "1", member_name: "Arjun Sharma", doctor: "Dr. Ramesh Nair", specialty: "Cardiologist", date: "2025-05-10", time: "10:30 AM", type: "Follow-up", notes: "Check blood pressure trends. Patient on Amlodipine 5mg.", status: "upcoming" },
  { id: "a2", member_id: "1", member_name: "Arjun Sharma", doctor: "Dr. Priya Menon", specialty: "General Physician", date: "2025-05-15", time: "09:00 AM", type: "Routine Checkup", notes: "Annual wellness visit. Review cholesterol levels.", status: "upcoming" },
  { id: "a3", member_id: "2", member_name: "Priya Sharma", doctor: "Dr. Sunita Iyer", specialty: "Gynecologist", date: "2025-05-12", time: "11:00 AM", type: "Routine", notes: "Routine annual visit.", status: "upcoming" },
  { id: "a4", member_id: "3", member_name: "Aarav Sharma", doctor: "Dr. Kiran Patel", specialty: "Pediatrician", date: "2025-05-08", time: "03:30 PM", type: "Vaccination", notes: "MMR booster due. Check growth chart.", status: "upcoming" },
  { id: "a5", member_id: "3", member_name: "Aarav Sharma", doctor: "Dr. Meera Joshi", specialty: "Dentist", date: "2025-04-20", time: "02:00 PM", type: "Dental Checkup", notes: "Cavity in lower molar filled. Next visit in 6 months.", status: "completed" },
  { id: "a6", member_id: "4", member_name: "Diya Sharma", doctor: "Dr. Kiran Patel", specialty: "Pediatrician", date: "2025-05-20", time: "04:00 PM", type: "Routine", notes: "Weight and height check. Vitamin D levels to be tested.", status: "upcoming" },
];

const MEMBERS = [
  { id: "", name: "All Members" },
  { id: "1", name: "Arjun Sharma" },
  { id: "2", name: "Priya Sharma" },
  { id: "3", name: "Aarav Sharma" },
  { id: "4", name: "Diya Sharma" },
];

const SPECIALTIES = ["Cardiologist","General Physician","Gynecologist","Pediatrician","Dentist","Neurologist","Orthopedic","Dermatologist","Ophthalmologist"];

export default function Appointments() {
  const [appts, setAppts] = useState(MOCK_APPTS);
  const [filter, setFilter] = useState("");
  const [tab, setTab] = useState("upcoming");
  const [showModal, setShowModal] = useState(false);
  const [editNotes, setEditNotes] = useState(null);
  const [notesText, setNotesText] = useState("");
  const [form, setForm] = useState({ member_id: "1", doctor: "", specialty: "General Physician", date: "", time: "", type: "Routine", notes: "" });

  useEffect(() => { api.getAppointments().then(setAppts).catch(() => {}); }, []);

  const filtered = appts.filter(a =>
    (tab === "all" || a.status === tab) &&
    (filter === "" || a.member_id === filter)
  );

  const addAppt = async () => {
    try {
      const a = await api.addAppointment(form);
      setAppts(p => [...p, a]);
    } catch {
      const member = MEMBERS.find(m => m.id === form.member_id);
      setAppts(p => [...p, { ...form, id: Date.now().toString(), member_name: member?.name || "", status: "upcoming" }]);
    }
    setShowModal(false);
    setForm({ member_id: "1", doctor: "", specialty: "General Physician", date: "", time: "", type: "Routine", notes: "" });
  };

  const markComplete = async (id) => {
    try { await api.completeAppointment(id); } catch {}
    setAppts(p => p.map(a => a.id === id ? { ...a, status: "completed" } : a));
  };

  const saveNotes = async () => {
    try { await api.updateNotes(editNotes.id, notesText); } catch {}
    setAppts(p => p.map(a => a.id === editNotes.id ? { ...a, notes: notesText } : a));
    setEditNotes(null);
  };

  const SPECIALTY_ICON = { "Cardiologist": "❤️", "General Physician": "🩺", "Gynecologist": "🌸", "Pediatrician": "🧸", "Dentist": "🦷", "Neurologist": "🧠", "Orthopedic": "🦴", "Dermatologist": "✨", "Ophthalmologist": "👁️" };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Appointments</h1>
          <p className="page-subtitle">Schedule and manage doctor visits for the family</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Book Appointment</button>
      </div>

      {/* Filters */}
      <div className="card card-sm" style={{ marginBottom: 24, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 6 }}>
          {["upcoming", "completed", "all"].map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className="btn btn-sm"
              style={{ background: tab === t ? "var(--teal)" : "var(--cream)", color: tab === t ? "white" : "var(--muted)", border: "none", textTransform: "capitalize" }}
            >{t}</button>
          ))}
        </div>
        <div style={{ marginLeft: "auto" }}>
          <select className="form-select" style={{ width: 180 }} value={filter} onChange={e => setFilter(e.target.value)}>
            {MEMBERS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
        <div style={{ fontSize: 13, color: "var(--muted)" }}>{filtered.length} appointments</div>
      </div>

      {/* Appointment list */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {filtered.map(a => (
          <div key={a.id} className={`appt-card ${a.status}`}>
            <div className="appt-header">
              <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                <div style={{ fontSize: 36, lineHeight: 1 }}>{SPECIALTY_ICON[a.specialty] || "🏥"}</div>
                <div>
                  <div className="appt-doctor">{a.doctor}</div>
                  <div className="appt-specialty">{a.specialty}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <span className={`badge ${a.status === "upcoming" ? "badge-teal" : "badge-success"}`}>{a.status}</span>
                <span className="badge badge-muted">{a.type}</span>
              </div>
            </div>

            <div className="appt-meta">
              <span>👤 {a.member_name}</span>
              <span>📅 {a.date}</span>
              <span>🕐 {a.time}</span>
            </div>

            {a.notes && (
              <div className="appt-notes">
                <strong style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: 0.8, color: "var(--gold-dark)" }}>📋 Doctor Notes</strong>
                <p style={{ marginTop: 4 }}>{a.notes}</p>
              </div>
            )}

            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              {a.status === "upcoming" && (
                <button className="btn btn-sm btn-primary" onClick={() => markComplete(a.id)}>✓ Mark Complete</button>
              )}
              <button
                className="btn btn-sm btn-outline"
                onClick={() => { setEditNotes(a); setNotesText(a.notes || ""); }}
              >📝 {a.notes ? "Edit Notes" : "Add Notes"}</button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: 60, color: "var(--muted)" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📅</div>
            <div style={{ fontSize: 18, fontWeight: 600 }}>No appointments found</div>
            <div style={{ fontSize: 14 }}>Book a new appointment to get started</div>
          </div>
        )}
      </div>

      {/* Book Appointment Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Book Appointment</h2>

            <div className="form-group">
              <label className="form-label">Family Member</label>
              <select className="form-select" value={form.member_id} onChange={e => setForm(f => ({ ...f, member_id: e.target.value }))}>
                {MEMBERS.filter(m => m.id).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Doctor Name</label>
                <input className="form-input" placeholder="Dr. Full Name" value={form.doctor} onChange={e => setForm(f => ({ ...f, doctor: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Specialty</label>
                <select className="form-select" value={form.specialty} onChange={e => setForm(f => ({ ...f, specialty: e.target.value }))}>
                  {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-input" type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label">Time</label>
                <input className="form-input" type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Visit Type</label>
              <select className="form-select" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
                {["Routine","Follow-up","Vaccination","Emergency","Dental Checkup","Lab Test"].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Doctor Notes (optional)</label>
              <textarea className="form-textarea" placeholder="Pre-visit notes or instructions..." value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>

            <div className="flex gap-8" style={{ marginTop: 8 }}>
              <button className="btn btn-primary w-full" onClick={addAppt}>Book Appointment</button>
              <button className="btn btn-outline" style={{ flexShrink: 0, padding: "10px 20px" }} onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Notes Modal */}
      {editNotes && (
        <div className="modal-overlay" onClick={() => setEditNotes(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Doctor Notes</h2>
            <p style={{ color: "var(--muted)", marginBottom: 16, fontSize: 14 }}>
              {editNotes.doctor} · {editNotes.member_name} · {editNotes.date}
            </p>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-textarea" style={{ minHeight: 120 }} value={notesText} onChange={e => setNotesText(e.target.value)} placeholder="Enter doctor's notes, prescriptions, follow-up instructions..." />
            </div>
            <div className="flex gap-8">
              <button className="btn btn-primary w-full" onClick={saveNotes}>Save Notes</button>
              <button className="btn btn-outline" style={{ flexShrink: 0, padding: "10px 20px" }} onClick={() => setEditNotes(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
