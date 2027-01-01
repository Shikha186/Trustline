import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { StoreContext } from "../../context/StoreContext";
import "./Dashboard.css";

const API = "http://localhost:5000/api/complaints";
const auth = () => ({ headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } });
const DEPT = { electricity: ["Electricity"], water: ["Water Leakage", "Water Supply"], road: ["Road Damage"] };
const STATUSES = ["Submitted", "In Progress", "Closed"];
const CATEGORIES = ["Garbage", "Road Damage", "Water Leakage", "Water Supply", "Electricity", "others"];

export default function StaffDashboard() {
  const { user, role, department, position, username, loading } = useContext(StoreContext);
  const [list, setList] = useState([]);
  const [f, setF] = useState({ search: "", status: "", category: "", priority: "" });
  const [error, setError] = useState("");

  const load = () =>
    axios.get(API, auth()).then((r) => setList(r.data)).catch(() => setError("Could not load complaints"));
  useEffect(() => { if (role === "staff") load(); }, [role]);

  if (loading) return <p>Loading...</p>;
  if (role !== "staff") return <p>Access denied: staff only.</p>;

  const act = (id, path, body) =>
    axios.put(`${API}/${id}/${path}`, body, auth()).then(load).catch(() => setError("Update failed"));

  // own department, plus categories that no department owns
  const owned = Object.values(DEPT).flat();
  const mine =
  position === "supervisor"
    ? list
    : list.filter((c) => DEPT[department]?.includes(c.category) || !owned.includes(c.category));
  const shown = mine.filter(
    (c) =>
      ["status", "category", "priority"].every((k) => !f[k] || c[k] === f[k]) &&
      `${c.trackingId} ${c.title} ${c.description} ${c.location}`.toLowerCase().includes(f.search.toLowerCase())
  );

  const exportCsv = () => {
    const cols = ["trackingId", "title", "category", "priority", "status", "location", "createdAt"];
    // the leading quote stops spreadsheets running user text as a formula
    const cell = (v) => `"${String(v ?? "").replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
    const csv = [cols, ...shown.map((c) => cols.map((k) => c[k]))].map((r) => r.map(cell).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "complaints.csv";
    a.click();
  };

  const select = (key, label, options) => (
    <select value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })}>
      <option value="">{label}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );

  return (
    <div className="staff-dashboard">
      <h1>Welcome, {username}</h1>
      <h3>{department} department ({position})</h3>
      <p>{STATUSES.map((s) => `${s}: ${mine.filter((c) => c.status === s).length}`).join(" | ")}</p>
      {error && <p role="alert">{error}</p>}
      <div className="filter-bar">
        <input placeholder="Search ID, text, location" value={f.search} onChange={(e) => setF({ ...f, search: e.target.value })} />
        {select("status", "All statuses", STATUSES)}
        {select("category", "All categories", CATEGORIES)}
        {select("priority", "All priorities", ["High", "Medium", "Low"])}
        <button onClick={exportCsv}>Export CSV</button>
      </div>
      <table>
        <thead>
          <tr><th>Tracking ID</th><th>Complaint</th><th>Priority</th><th>Assigned</th><th>Status</th></tr>
        </thead>
        <tbody>
          {shown.map((c) => (
            <tr key={c._id}>
              <td>{c.trackingId}</td>
              <td><b>{c.title}</b><br />{c.description}<br />{c.category}, {c.location}</td>
              <td>{c.priority}</td>
              <td>
                {c.assignedToName || (
                  <button onClick={() => act(c._id, "assign", { staffId: user._id, staffName: username })}>Take</button>
                )}
              </td>
              <td>
                <select value={c.status} onChange={(e) => act(c._id, "status", { status: e.target.value })}>
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}