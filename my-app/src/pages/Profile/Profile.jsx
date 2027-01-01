import { useContext, useState } from "react";
import axios from "axios";
import { Phone, MapPin, Home, Building2, Map, Hash, Mail, Pencil } from "lucide-react";
import { StoreContext } from "../../context/StoreContext";
import "./Profile.css";

const FIELDS = [
  ["phone", "Phone No.", Phone],
  ["address1", "Address Line 1", Home],
  ["address2", "Address Line 2", MapPin],
  ["city", "City", Building2],
  ["state", "State", Map],
  ["pincode", "Pincode", Hash],
];

export default function Profile() {
  const { user, updateUser, loading } = useContext(StoreContext);
  const [form, setForm] = useState(null); // null means view mode
  const [msg, setMsg] = useState("");

  if (loading) return <p>Loading...</p>;
  if (!user) return <p className="profile-page">Please log in to see your profile.</p>;

  const save = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put("http://localhost:5000/api/user/profile", form, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      updateUser(res.data);
      setForm(null);
      setMsg("Profile updated");
    } catch (err) {
      setMsg(err.response?.data?.msg || "Update failed");
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-banner">
        <div className="profile-avatar">{user.username?.charAt(0).toUpperCase()}</div>
        <div>
          <h2>{user.username}</h2>
          <p><Mail size={16} /> {user.email}</p>
          <span className="profile-role">{user.role}</span>
        </div>
      </div>

      <form className="profile-body" onSubmit={save}>
        <h3>{form ? "Edit your details" : "Personal details"}</h3>

        <div className="profile-grid">
          {FIELDS.map(([key, label, Icon]) => (
            <div className="profile-item" key={key}>
              <Icon size={20} />
              <div>
                <label htmlFor={key}>{label}</label>
                {form ? (
                  <input
                    id={key}
                    value={form[key] || ""}
                    required={key !== "address2"}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                ) : (
                  <p>{user[key] || "Not added"}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {msg && <p className="profile-msg" role="status">{msg}</p>}

        <div className="profile-actions">
          {form ? (
            <>
              <button key="save" type="submit">Save changes</button>
              <button key="cancel" type="button" className="secondary" onClick={() => { setForm(null); setMsg(""); }}>
                Cancel
              </button>
            </>
          ) : (
            <button key="edit" type="button" onClick={() => { setForm({ ...user }); setMsg(""); }}>
              <Pencil size={16} /> Edit profile
            </button>
          )}
        </div>
      </form>
    </div>
  );
}