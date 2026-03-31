import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE = "https://76pd12y747.execute-api.ap-south-1.amazonaws.com";

const getToken = () => localStorage.getItem("token") || "";

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

function Toast({ msg, type }) {
  if (!msg) return null;
  return (
    <div
      style={{
        position: "fixed",
        top: 24,
        right: 24,
        zIndex: 9999,
        background: type === "success" ? "#16a34a" : "#dc2626",
        color: "#fff",
        padding: "12px 22px",
        borderRadius: 8,
        fontSize: 14,
        fontWeight: 600,
        boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
      }}
    >
      {msg}
    </div>
  );
}

export default function AdminProfile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    department: "",
    role: "Department Admin",
    created_at: "",
  });

  const [pwData, setPwData] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ msg: "", type: "success" });
  const [activeTab, setActiveTab] = useState("profile");

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg: "", type: "success" }), 3000);
  };

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/api/admin/profile`, {
          headers: authHeaders(),
        });
        if (res.ok) {
          const data = await res.json();
          setProfile({
            name: data.full_name || "",
            email: data.email || "",
            department: data.department_name || "",
            role: "Department Admin",
            created_at: data.created_at || "",
          });
        } else {
          const token = getToken();
          if (token) {
            try {
              const payload = JSON.parse(atob(token.split(".")[1]));
              setProfile({
                name: payload.name || "",
                email: payload.email || "",
                department: payload.department_name || "",
                role: "Department Admin",
                created_at: "",
              });
            } catch {
              // silent
            }
          }
        }
      } catch {
        showToast("Failed to load profile", "error");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handlePasswordChange = async () => {
    if (!pwData.current_password) {
      showToast("Please enter your current password", "error");
      return;
    }
    if (pwData.new_password !== pwData.confirm_password) {
      showToast("New passwords do not match", "error");
      return;
    }
    if (pwData.new_password.length < 8) {
      showToast("Password must be at least 8 characters", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/api/admin/change-password`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          current_password: pwData.current_password,
          new_password: pwData.new_password,
        }),
      });
      if (res.ok) {
        setPwData({ current_password: "", new_password: "", confirm_password: "" });
        showToast("Password changed successfully");
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.message || "Failed to change password", "error");
      }
    } catch {
      showToast("Network error", "error");
    } finally {
      setSaving(false);
    }
  };

  const initials = (profile.name || "DA")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const formatDate = (dateStr) => {
    if (!dateStr) return "--";
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <Toast {...toast} />

      {/* Navbar */}
      <nav style={{ background: "#1a2332", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
        <span style={{ color: "#fff", fontWeight: 700, fontSize: 18 }}>
          Admin Panel — {profile.department || ""}
        </span>
        <button
          onClick={() => window.history.back()}
          style={{ border: "1.5px solid #fff", background: "transparent", color: "#fff", padding: "6px 18px", borderRadius: 8, cursor: "pointer", fontWeight: 600, fontSize: 14 }}
        >
          Back to Dashboard
        </button>
      </nav>

      <div style={{ maxWidth: 580, margin: "0 auto", padding: "40px 24px" }}>
        {loading ? (
          <div style={{ textAlign: "center", padding: 80, color: "#64748b", fontSize: 15 }}>
            Loading profile...
          </div>
        ) : (
          <>
            {/* Profile Header Card */}
            <div style={{ background: "linear-gradient(135deg, #1a2332 0%, #2563eb 100%)", borderRadius: 16, padding: "14px 20px", display: "flex", alignItems: "center", gap: 24, marginBottom: 28, color: "#fff" }}>
              <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,0.15)", border: "2px solid rgba(255,255,255,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 800, flexShrink: 0 }}>
                {initials}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>{profile.name || "--"}</div>
                <div style={{ fontSize: 13, opacity: 0.75, marginBottom: 4 }}>{profile.role}</div>
                <div style={{ fontSize: 13, opacity: 0.6 }}>{profile.email}</div>
              </div>
              {profile.created_at && (
                <div style={{ textAlign: "right", fontSize: 12, opacity: 0.65 }}>
                  Account created<br />
                  <span style={{ fontWeight: 600, opacity: 1 }}>{formatDate(profile.created_at)}</span>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div style={{ display: "flex", borderBottom: "2px solid #e2e8f0", marginBottom: 24 }}>
              {[{ id: "profile", label: "Profile Information" }, { id: "password", label: "Change Password" }].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{ padding: "10px 24px", border: "none", borderBottom: activeTab === tab.id ? "2px solid #0891b2" : "2px solid transparent", background: "transparent", color: activeTab === tab.id ? "#0891b2" : "#64748b", fontWeight: activeTab === tab.id ? 700 : 500, fontSize: 14, cursor: "pointer", marginBottom: -2 }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Profile Information Tab */}
            {activeTab === "profile" && (
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "28px 32px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                <h3 style={{ margin: "0 0 24px", fontSize: 15, fontWeight: 700, color: "#1a2332" }}>Personal Information</h3>
                {[
                  { label: "Full Name", value: profile.name },
                  { label: "Email Address", value: profile.email },
                  { label: "Department", value: profile.department },
                  { label: "Role", value: profile.role },
                  { label: "Account Created", value: formatDate(profile.created_at) },
                ].map((field) => (
                  <div key={field.label} style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.07em" }}>{field.label}</div>
                    <div style={{ padding: "10px 14px", borderRadius: 8, background: "#f1f5f9", fontSize: 15, color: "#1a2332" }}>{field.value || "--"}</div>
                  </div>
                ))}
                <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>Profile information can only be modified by the system administrator.</p>
              </div>
            )}

            {/* Change Password Tab */}
            {activeTab === "password" && (
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: "28px 32px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
                <h3 style={{ margin: "0 0 24px", fontSize: 15, fontWeight: 700, color: "#1a2332" }}>Change Password</h3>
                <div style={{ maxWidth: 380 }}>
                  {[
                    { label: "Current Password", key: "current_password" },
                    { label: "New Password", key: "new_password" },
                    { label: "Confirm New Password", key: "confirm_password" },
                  ].map((field) => (
                    <div key={field.key} style={{ marginBottom: 20 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.07em" }}>{field.label}</div>
                      <input
                        type="password"
                        value={pwData[field.key]}
                        onChange={(e) => setPwData((p) => ({ ...p, [field.key]: e.target.value }))}
                        style={{ width: "100%", boxSizing: "border-box", padding: "10px 14px", borderRadius: 8, border: "1.5px solid #cbd5e1", fontSize: 15, color: "#1a2332", background: "#f8fafc", outline: "none" }}
                      />
                    </div>
                  ))}
                  {pwData.new_password.length > 0 && (
                    <p style={{ fontSize: 12, margin: "-8px 0 16px", color: pwData.new_password.length >= 8 ? "#16a34a" : "#dc2626" }}>
                      {pwData.new_password.length >= 8 ? "Password meets the minimum length requirement" : `${8 - pwData.new_password.length} more characters required`}
                    </p>
                  )}
                  <button
                    onClick={handlePasswordChange}
                    disabled={saving}
                    style={{ padding: "10px 28px", borderRadius: 8, border: "none", background: saving ? "#93c5fd" : "#0891b2", color: "#fff", fontWeight: 700, cursor: saving ? "not-allowed" : "pointer", fontSize: 14 }}
                  >
                    {saving ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}