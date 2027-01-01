import { useEffect, useState } from "react";
import axios from "axios";
import { ClipboardList } from "lucide-react";
import "./MyComplaints.css";

export default function MyComplaints() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("Loading...");

  useEffect(() => {
    const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
    axios.get("http://localhost:5000/api/complaints/me", { headers })
      .then((r) => { setItems(r.data); setMsg(r.data.length ? "" : "No complaints yet."); })
      .catch(() => setMsg("Please log in as a citizen to see this."));
  }, []);

  return (
    <div className="list-page">
      <div className="list-header">
        <ClipboardList size={30} />
        <h2>My Complaints</h2>
      </div>
      {msg && <p className="list-empty">{msg}</p>}
      {items.map((i) => (
        <div className="list-card" key={i._id}>
          <div className="list-top">
            <h3>{i.title}</h3>
            <span className={`badge ${i.status.toLowerCase().replace(" ", "-")}`}>{i.status}</span>
          </div>
          <p>{i.location}</p>
          <small>
            {i.trackingId} | {i.category} | {new Date(i.createdAt).toLocaleDateString("en-IN")}
          </small>
        </div>
      ))}
    </div>
  );
}
