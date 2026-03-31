import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function RegisterAdmin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    role: "DEPARTMENT_ADMIN",
  });

  const [adminsList, setAdminsList] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch(
        "https://76pd12y747.execute-api.ap-south-1.amazonaws.com/api/super-admin/admins",
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
        },
      );

      const data = await response.json();

      if (response.ok) {
        const admins =
          typeof data.body === "string" ? JSON.parse(data.body) : data;
        const filtered = admins.filter((admin) => admin.role !== "SUPER_ADMIN");
        setAdminsList(filtered);
      } else {
        setAdminsList([]);
      }
    } catch (error) {
      console.error("Error fetching admins:", error);
      setAdminsList([]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const token = localStorage.getItem("token");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "https://76pd12y747.execute-api.ap-south-1.amazonaws.com/api/super-admin/register-admin",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + token,
          },
          body: JSON.stringify(formData),
        },
      );

      const data = await response.json();

      if (response.ok) {
        alert("Admin Registered Successfully");

        setFormData({
          name: "",
          email: "",
          password: "",
          department: "",
          role: "DEPARTMENT_ADMIN",
        });

        fetchAdmins();
      } else {
        alert(data.message);
      }
    } catch {
      alert("Something went wrong");
    }
  };

  return (
    <>
      {/* Top bar — unchanged class names */}
      <div className="sr-topbar">
        <button
          className="sr-back-btn"
          onClick={() => navigate("/super-admin")}
        >
          ← Back to Dashboard
        </button>
      </div>

      <div style={{
        padding: "24px",
        backgroundColor: "#f1f5f9",
        minHeight: "100vh",
        fontFamily: "'Segoe UI', sans-serif",
      }}>

        {/* ── Register Form Card ── */}
        <div style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "8px",
          padding: "24px",
          maxWidth: "460px",
          marginBottom: "24px",
        }}>
          <h2 style={{
            margin: "0 0 4px 0",
            fontSize: "15px",
            fontWeight: 700,
            color: "#1e293b",
            paddingBottom: "10px",
            borderBottom: "2px solid #3b82f6",
            display: "inline-block",
          }}>
            Register Department Admin
          </h2>

          <form onSubmit={handleSubmit} style={{ marginTop: "18px" }}>
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              required
              onChange={handleChange}
              style={inputStyle}
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              required
              onChange={handleChange}
              style={inputStyle}
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              required
              onChange={handleChange}
              style={inputStyle}
            />

            <select
              name="role"
              value={formData.role}
              onChange={handleChange}
              style={inputStyle}
              required
            >
              <option value="">Select Role</option>
              <option value="DEPARTMENT_ADMIN">DEPARTMENT_ADMIN</option>
            </select>

            <input
              type="text"
              name="department"
              placeholder="Department Name"
              value={formData.department}
              required
              onChange={handleChange}
              style={inputStyle}
            />

            <button type="submit" style={submitStyle}>
              Register Admin
            </button>
          </form>
        </div>

        {/* ── Registered Admins Table Card ── */}
        <div style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "8px",
          padding: "24px",
        }}>
          <h2 style={{
            margin: "0 0 4px 0",
            fontSize: "15px",
            fontWeight: 700,
            color: "#1e293b",
            paddingBottom: "10px",
            borderBottom: "2px solid #3b82f6",
            display: "inline-block",
            marginBottom: "16px",
          }}>
            Registered Admins
          </h2>

          {loading ? (
            <p style={{ color: "#64748b", fontSize: "13px" }}>Loading admins…</p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={tableStyle}>
                <thead>
                  <tr>
                    {["Name", "Department", "Role", "Status", "Registered On"].map((h) => (
                      <th key={h} style={thStyle}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {adminsList.length > 0 ? (
                    adminsList.map((admin, i) => (
                      <tr key={admin.admin_id} style={{
                        background: i % 2 === 0 ? "#ffffff" : "#f8fafc",
                        borderBottom: "1px solid #e2e8f0",
                      }}>
                        <td style={tdStyle}>{admin.full_name}</td>
                        <td style={tdStyle}>{admin.department_id || "N/A"}</td>
                        <td style={tdStyle}>{admin.role}</td>
                        <td style={tdStyle}>
                          <span style={{
                            color: admin.is_active ? "#15803d" : "#b91c1c",
                            fontWeight: 600,
                            fontSize: "12px",
                          }}>
                            {admin.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td style={{ ...tdStyle, color: "#64748b", fontSize: "12px" }}>
                          {formatDate(admin.created_at)}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: "center", padding: "24px", color: "#64748b", fontSize: "13px" }}>
                        No admins registered yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </>
  );
}

// ── Style tokens ─────────────────────────────────────────────────────────────

const inputStyle = {
  display: "block",
  width: "100%",
  padding: "8px 10px",
  margin: "0 0 10px 0",
  border: "1px solid #e2e8f0",
  borderRadius: "6px",
  fontSize: "13px",
  color: "#1e293b",
  background: "#ffffff",
  boxSizing: "border-box",
  outline: "none",
};

const submitStyle = {
  padding: "8px 20px",
  backgroundColor: "#3b82f6",
  color: "#ffffff",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "13px",
  fontWeight: 600,
  marginTop: "4px",
};

const tableStyle = {
  width: "100%",
  borderCollapse: "collapse",
  fontSize: "13px",
};

const thStyle = {
  padding: "10px 14px",
  textAlign: "left",
  fontWeight: 600,
  background: "#1e293b",
  color: "#ffffff",
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "10px 14px",
  color: "#1e293b",
};

export default RegisterAdmin;