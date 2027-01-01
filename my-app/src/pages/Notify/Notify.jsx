import { useEffect, useState } from "react";
import axios from "axios";
import { Bell } from "lucide-react";
import "./Notify.css";

export default function Notify() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("Loading...");

  useEffect(() => {
    const headers = { Authorization: `Bearer ${localStorage.getItem("token")}` };
    axios.get("http://localhost:5000/api/notifications", { headers })
      .then((r) => { setItems(r.data); setMsg(r.data.length ? "" : "No notifications yet."); })
      .catch(() => setMsg("Please log in to see notifications."));
  }, []);

  return (
    <div className="list-page">
      <div className="list-header">
        <Bell size={30} />
        <h2>Notifications</h2>
      </div>
      {msg && <p className="list-empty">{msg}</p>}
      {items.map((i) => (
        <div className="list-card" key={i._id}>
          {i.message}
          <small>{new Date(i.createdAt).toLocaleString("en-IN")}</small>
        </div>
      ))}
    </div>
  );
}