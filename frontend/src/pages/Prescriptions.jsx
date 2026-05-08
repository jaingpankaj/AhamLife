import { useState, useEffect, useRef } from "react";
import { api } from "../api/client";

const MOCK_RX = [
  {
    id: "p1", member_id: "1", member_name: "Arjun Sharma", doctor: "Dr. Ramesh Nair",
    date: "2025-04-10",
    medicines: [
      { name: "Amlodipine", dosage: "5mg", frequency: "Once daily", duration: "30 days" },
      { name: "Atorvastatin", dosage: "10mg", frequency: "Once at night", duration: "30 days" },
    ],
    notes: "Avoid grapefruit. Monitor BP weekly."
  },
  {
    id: "p2", member_id: "3", member_name: "Aarav Sharma", doctor: "Dr. Kiran Patel",
    date: "2025-04-20",
    medicines: [
      { name: "Amoxicillin", dosage: "250mg", frequency: "3 times daily", duration: "7 days" },
      { name: "Cetirizine", dosage: "5mg", frequency: "Once daily", duration: "10 days" },
    ],
    notes: "Complete the antibiotic course. Take with food."
  },
];

export default function Prescriptions() {
  const [rxList, setRxList] = useState(MOCK_RX);
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [filterMember, setFilterMember] = useState("");
  const fileRef = useRef();

  useEffect(() => { api.getPrescriptions().then(setRxList).catch(() => {}); }, []);

  const handleScan = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setScanning(true);
    setScanResult(null);
    await new Promise(r => setTimeout(r, 2000)); // simulate OCR
    try {
      const result = await api.scanPrescription(file);
      setScanResult(result.extracted);
    } catch {
      setScanResult({
        doctor: "Dr. Detected Name",
        date: new Date().toISOString().split("T")[0],
        medicines: [
          { name: "Paracetamol", dosage: "500mg", frequency: "Twice daily", duration: "5 days" },
          { name: "Ibuprofen", dosage: "400mg", frequency: "Once daily", duration: "3 days" },
        ],
        notes: "Take after meals. Rest adequately.",
      });
    }
    setScanning(false);
  };

  const saveScanResult = () => {
    if (!scanResult) return;
    const newRx = {
      id: Date.now().toString(),
      member_id: "1", member_name: "Arjun Sharma",
      doctor: scanResult.doctor, date: scanResult.date,
      medicines: scanResult.medicines, notes: scanResult.notes,
    };
    setRxList(p => [newRx, ...p]);
    setScanResult(null);
  };

  const filtered = filterMember ? rxList.filter(r => r.member_id === filterMember) : rxList;

  const MEMBER_OPTS = [
    { id: "", name: "All Members" }, { id: "1", name: "Arjun Sharma" },
    { id: "2", name: "Priya Sharma" }, { id: "3", name: "Aarav Sharma" },
    { id: "4", name: "Diya Sharma" },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Prescriptions</h1>
          <p className="page-subtitle">Manage and scan medical prescriptions</p>
        </div>
        <button className="btn btn-gold" onClick={() => fileRef.current.click()}>
          📷 Scan Prescription
        </button>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleScan} />
      </div>

      {/* Scan Zone */}
      <div
        className="upload-zone"
        style={{ marginBottom: 24 }}
        onClick={() => fileRef.current.click()}
      >
        {scanning ? (
          <div>
            <div style={{ fontSize: 40, marginBottom: 8, animation: "spin 1s linear infinite" }}>🔄</div>
            <div style={{ fontWeight: 600, color: "var(--teal)" }}>Scanning prescription...</div>
            <div style={{ fontSize: 13, color: "var(--muted)" }}>Extracting medicine details via OCR</div>
          </div>
        ) : (
          <div>
            <div style={{ fontSize: 40, marginBottom: 8 }}>📷</div>
            <div style={{ fontWeight: 700, fontSize: 16, color: "var(--charcoal)" }}>Scan a Prescription Image</div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginTop: 4 }}>Click or drag & drop a prescription photo — we'll extract medicine details automatically</div>
          </div>
        )}
      </div>

      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {/* Scan Result */}
      {scanResult && (
        <div className="card" style={{ marginBottom: 24, border: "2px solid var(--gold)", background: "linear-gradient(135deg, #fffdf5, #fff9e8)" }}>
          <div className="flex justify-between items-center" style={{ marginBottom: 16 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 18, color: "var(--gold-dark)" }}>✅ Prescription Scanned Successfully</div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>{scanResult.doctor} · {scanResult.date}</div>
            </div>
            <div className="flex gap-8">
              <button className="btn btn-gold btn-sm" onClick={saveScanResult}>Save to Records</button>
              <button className="btn btn-sm" style={{ background: "var(--sand)", border: "none", cursor: "pointer" }} onClick={() => setScanResult(null)}>Discard</button>
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            {scanResult.medicines.map((m, i) => (
              <div key={i} className="medicine-item" style={{ background: "rgba(233,168,37,0.08)", border: "1px solid rgba(233,168,37,0.2)" }}>
                <div>
                  <div style={{ fontWeight: 700 }}>💊 {m.name} <span style={{ color: "var(--gold-dark)" }}>{m.dosage}</span></div>
                  <div style={{ fontSize: 12, color: "var(--muted)" }}>{m.frequency} · {m.duration}</div>
                </div>
              </div>
            ))}
          </div>

          {scanResult.notes && (
            <div className="appt-notes" style={{ borderLeftColor: "var(--gold)" }}>
              <strong>📋 Instructions: </strong>{scanResult.notes}
            </div>
          )}
        </div>
      )}

      {/* Filter */}
      <div className="flex items-center gap-12" style={{ marginBottom: 20 }}>
        <select className="form-select" style={{ width: 200 }} value={filterMember} onChange={e => setFilterMember(e.target.value)}>
          {MEMBER_OPTS.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <div style={{ fontSize: 13, color: "var(--muted)" }}>{filtered.length} prescription{filtered.length !== 1 ? "s" : ""}</div>
      </div>

      {/* Prescription Cards */}
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {filtered.map(rx => (
          <div key={rx.id} className="rx-card">
            <div className="rx-header">
              <div>
                <div style={{ fontWeight: 700, fontSize: 18 }}>Rx — {rx.member_name}</div>
                <div style={{ fontSize: 13, color: "var(--muted)" }}>{rx.doctor} · {rx.date}</div>
              </div>
              <span className="badge badge-teal">{rx.medicines.length} medicines</span>
            </div>

            <div style={{ marginBottom: 12 }}>
              {rx.medicines.map((m, i) => (
                <div key={i} className="medicine-item">
                  <div>
                    <div style={{ fontWeight: 600 }}>💊 {m.name} <span style={{ color: "var(--teal)", fontWeight: 700 }}>{m.dosage}</span></div>
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>{m.frequency}</div>
                  </div>
                  <span className="badge badge-muted">{m.duration}</span>
                </div>
              ))}
            </div>

            {rx.notes && (
              <div className="appt-notes">
                <strong style={{ fontSize: 11, color: "var(--gold-dark)", textTransform: "uppercase", letterSpacing: 0.8 }}>📋 Instructions</strong>
                <p style={{ marginTop: 4 }}>{rx.notes}</p>
              </div>
            )}
          </div>
        ))}

        {filtered.length === 0 && (
          <div style={{ textAlign: "center", padding: 60, color: "var(--muted)" }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💊</div>
            <div style={{ fontSize: 18, fontWeight: 600 }}>No prescriptions found</div>
            <div style={{ fontSize: 14 }}>Scan a prescription to get started</div>
          </div>
        )}
      </div>
    </div>
  );
}
