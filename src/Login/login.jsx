import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");

    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);

      const res = await axios.post(
        "https://76pd12y747.execute-api.ap-south-1.amazonaws.com/login",
        { email: email.trim(), password: password.trim() },
        { headers: { "Content-Type": "application/json" } },
      );

      const { access_token, role, department } = res.data;

      // Store auth details
      localStorage.setItem("token", access_token);
      localStorage.setItem("role", role);
      localStorage.setItem("department", department);

      // Role-based redirect
      if (role.includes("SUPER_ADMIN")) {
        navigate("/super-admin");
      } else if (role.includes("DEPARTMENT_ADMIN")) {
        navigate(`/admin/${department.toLowerCase()}`);
      } else {
        setError("Unauthorized role.");
        localStorage.clear();
      }
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Invalid email or password.");
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f1f5f9",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Segoe UI', sans-serif",
    }}>
      <div style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "10px",
        padding: "36px 32px",
        width: "100%",
        maxWidth: "380px",
        boxSizing: "border-box",
      }}>

        {/* Header */}
        <div style={{ marginBottom: "28px" }}>
          <div style={{
            width: "40px", height: "6px",
            background: "#3b82f6",
            borderRadius: "4px",
            marginBottom: "16px",
          }} />
          <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#1e293b" }}>
            Admin Login
          </h2>
          <p style={{ margin: "4px 0 0 0", fontSize: "13px", color: "#64748b" }}>
            Sign in to your admin account
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div style={{
            background: "#fef2f2",
            border: "1px solid #fca5a5",
            color: "#b91c1c",
            borderRadius: "6px",
            padding: "10px 12px",
            fontSize: "13px",
            marginBottom: "16px",
          }}>
            {error}
          </div>
        )}

        {/* Email */}
        <div style={{ marginBottom: "12px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#374151", marginBottom: "6px" }}>
            Email
          </label>
          <input
            type="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
            style={inputStyle}
          />
        </div>

        {/* Password */}
        <div style={{ marginBottom: "20px" }}>
          <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: "#374151", marginBottom: "6px" }}>
            Password
          </label>
          <div style={{ position: "relative" }}>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              style={{ ...inputStyle, paddingRight: "60px" }}
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              style={{
                position: "absolute", right: "10px", top: "50%",
                transform: "translateY(-50%)",
                background: "none", border: "none",
                cursor: "pointer", fontSize: "11px",
                fontWeight: 600,
                color: "#3b82f6",
                padding: "0",
              }}
              tabIndex={-1}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
        </div>

        {/* Login button */}
        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px",
            background: loading ? "#93c5fd" : "#3b82f6",
            color: "#ffffff",
            border: "none",
            borderRadius: "6px",
            fontSize: "14px",
            fontWeight: 600,
            cursor: loading ? "default" : "pointer",
            transition: "background 0.2s",
          }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

        <p style={{ textAlign: "center", fontSize: "12px", color: "#94a3b8", marginTop: "20px", marginBottom: 0 }}>
          Civic Grievance Portal — Admin Panel
        </p>
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "9px 10px",
  fontSize: "13px",
  border: "1px solid #e2e8f0",
  borderRadius: "6px",
  boxSizing: "border-box",
  outline: "none",
  color: "#1e293b",
  background: "#ffffff",
};

export default Login;