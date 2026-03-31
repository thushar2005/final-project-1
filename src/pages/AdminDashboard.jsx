import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

const STATUS_OPTIONS = ["Pending", "In Progress", "Resolved"];

const generateStatusMessage = (status, remarks) => {
  const base = (() => {
    switch (status) {
      case "Resolved":
        return "Great news! Your complaint has been resolved. Thank you for using our portal.";
      case "In Progress":
        return "Your complaint is currently being reviewed and is in progress. We will update you once it is resolved.";
      case "Pending":
        return "Your complaint has been received and is pending review. We will get back to you shortly.";
      default:
        return `Your complaint status has been updated to "${status}". Please check the portal for more details.`;
    }
  })();
  return remarks ? `${base} Remarks: ${remarks}` : base;
};

const statusColor = (s = "") => {
  const map = {
    pending: "#f59e0b",
    "in progress": "#3b82f6",
    resolved: "#22c55e",
  };
  return map[s.toLowerCase()] || "#94a3b8";
};

// ── Complaint Details Modal ───────────────────────────────────
function ComplaintModal({ complaint, onClose }) {
  if (!complaint) return null;

  const fields = [
    { label: "Complaint ID", value: complaint.id },
    { label: "Description", value: complaint.description },
    { label: "Status", value: complaint.status || "Pending" },
    { label: "Ward / Location", value: complaint.ward || complaint.address || "--" },
    { label: "Category", value: complaint.category || "--" },
    { label: "User ID", value: complaint.userId || complaint.user || "--" },
    { label: "User Email", value: complaint.email || "--" },
    { label: "Date Submitted", value: complaint.createdAt ? new Date(complaint.createdAt).toLocaleString() : "--" },
    { label: "Remarks", value: complaint.remarks || "--" },
  ];

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0,
        background: "rgba(0,0,0,0.45)",
        zIndex: 1000,
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: 12,
          padding: "28px 32px",
          width: "100%",
          maxWidth: 560,
          maxHeight: "85vh",
          overflowY: "auto",
          boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
          fontFamily: "'Segoe UI', sans-serif",
        }}
      >
        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
          paddingBottom: 12,
          borderBottom: "2px solid #3b82f6",
        }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1e293b" }}>
            Complaint Details
          </h3>
          <button
            onClick={onClose}
            style={{
              background: "none", border: "none",
              fontSize: 20, cursor: "pointer",
              color: "#64748b", lineHeight: 1,
              padding: "0 4px",
            }}
          >
            &times;
          </button>
        </div>

        <div style={{ marginBottom: 20 }}>
          <span style={{
            display: "inline-block",
            padding: "4px 14px",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 700,
            background: complaint.status?.toLowerCase() === "resolved"
              ? "#d1fae5"
              : complaint.status?.toLowerCase() === "in progress"
              ? "#dbeafe"
              : "#fef3c7",
            color: complaint.status?.toLowerCase() === "resolved"
              ? "#065f46"
              : complaint.status?.toLowerCase() === "in progress"
              ? "#1e40af"
              : "#92400e",
          }}>
            {(complaint.status || "Pending").toUpperCase()}
          </span>
        </div>

        {fields.map((field) => (
          <div key={field.label} style={{ marginBottom: 16 }}>
            <div style={{
              fontSize: 11, fontWeight: 700,
              color: "#94a3b8", textTransform: "uppercase",
              letterSpacing: "0.07em", marginBottom: 4,
            }}>
              {field.label}
            </div>
            <div style={{
              padding: "9px 12px",
              background: "#f1f5f9",
              borderRadius: 6,
              fontSize: 13,
              color: "#1e293b",
              wordBreak: "break-word",
            }}>
              {field.value}
            </div>
          </div>
        ))}

        <div style={{ marginBottom: 16 }}>
          <div style={{
            fontSize: 11, fontWeight: 700,
            color: "#94a3b8", textTransform: "uppercase",
            letterSpacing: "0.07em", marginBottom: 4,
          }}>
            Attached Image
          </div>
          {complaint.imageUrl ? (
            <img
              src={complaint.imageUrl}
              alt="Complaint"
              style={{ width: "100%", borderRadius: 6, border: "1px solid #e2e8f0" }}
            />
          ) : (
            <div style={{
              padding: "20px",
              background: "#f8fafc",
              border: "1px dashed #cbd5e1",
              borderRadius: 6,
              textAlign: "center",
              fontSize: 13,
              color: "#94a3b8",
            }}>
              No image attached
            </div>
          )}
        </div>

        <button
          onClick={onClose}
          style={{
            width: "100%",
            padding: "10px",
            background: "#1e293b",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            fontWeight: 700,
            fontSize: 14,
            marginTop: 4,
            fontFamily: "inherit",
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────
function AdminDashboard() {
  const navigate = useNavigate();
  const { department } = useParams();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");

  const [modalComplaint, setModalComplaint] = useState(null);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [sectionStatus, setSectionStatus] = useState("");
  const [sectionRemarks, setSectionRemarks] = useState("");
  const [sectionUpdating, setSectionUpdating] = useState(false);

  const [notifEmail, setNotifEmail] = useState("");
  const [notifMessage, setNotifMessage] = useState("");
  const [notifSending, setNotifSending] = useState(false);

  const [toast, setToast] = useState(null);

  const token = localStorage.getItem("token");

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    if (!token) { navigate("/login"); return; }

    const fetchComplaints = async () => {
      try {
        setLoading(true);
        let url = `https://76pd12y747.execute-api.ap-south-1.amazonaws.com/api/admin/${department}/complaints`;
        if (statusFilter) url += `?status=${statusFilter}`;

        const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
        if (res.status === 401 || res.status === 403) {
          localStorage.clear(); navigate("/login"); return;
        }
        const data = await res.json();
        setComplaints(data);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [token, department, statusFilter, navigate]);

  // ── Compute stats from complaints data ──────────────────────
  const stats = {
    total: complaints.length,
    pending: complaints.filter(c => (c.status || "").toLowerCase() === "pending").length,
    inProgress: complaints.filter(c => (c.status || "").toLowerCase() === "in progress").length,
    resolved: complaints.filter(c => (c.status || "").toLowerCase() === "resolved").length,
  };

  const handleSectionUpdate = async () => {
    if (!selectedComplaint || !sectionStatus) return;
    setSectionUpdating(true);
    try {
      const res = await fetch(
        `https://76pd12y747.execute-api.ap-south-1.amazonaws.com/api/admin/update-status/${selectedComplaint.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ status: sectionStatus, remarks: sectionRemarks }),
        }
      );
      if (res.ok) {
        await fetch("https://76pd12y747.execute-api.ap-south-1.amazonaws.com/api/notify", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            email: selectedComplaint.email,
            message: generateStatusMessage(sectionStatus, sectionRemarks),
            complaintId: selectedComplaint.id,
            type: "STATUS_UPDATE",
          }),
        });
        setComplaints((prev) =>
          prev.map((c) =>
            c.id === selectedComplaint.id ? { ...c, status: sectionStatus } : c
          )
        );
        setSelectedComplaint(null);
        setSectionStatus("");
        setSectionRemarks("");
        showToast(`Status set to "${sectionStatus}" — user notified.`);
      }
    } catch {
      showToast("Update failed. Try again.", "error");
    } finally {
      setSectionUpdating(false);
    }
  };

  const handleSendNotification = async () => {
    if (!notifEmail || !notifMessage) {
      showToast("Please fill in both fields.", "error");
      return;
    }
    setNotifSending(true);
    try {
      const res = await fetch("https://76pd12y747.execute-api.ap-south-1.amazonaws.com/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ email: notifEmail, message: notifMessage, type: "MANUAL" }),
      });
      if (res.ok) {
        showToast("Notification sent.");
        setNotifEmail("");
        setNotifMessage("");
      }
    } catch {
      showToast("Failed to send notification.", "error");
    } finally {
      setNotifSending(false);
    }
  };

  const t = {
    bg: "#f1f5f9", cardBg: "#ffffff", border: "#e2e8f0",
    headerBg: "#1e293b", btnDark: "#334155", primary: "#3b82f6",
    text: "#1e293b", muted: "#64748b", white: "#ffffff",
  };

  const inputStyle = {
    width: "100%", padding: "8px 10px", fontSize: "13px",
    border: `1px solid ${t.border}`, borderRadius: "6px",
    boxSizing: "border-box", outline: "none",
    color: t.text, background: t.white, fontFamily: "inherit",
  };

  const btnPrimary = {
    padding: "8px 16px", fontSize: "13px",
    background: t.primary, color: t.white,
    border: "none", borderRadius: "6px",
    cursor: "pointer", fontWeight: 600,
  };

  const btnDark = {
    padding: "8px 12px", fontSize: "13px",
    background: t.btnDark, color: t.white,
    border: "none", borderRadius: "6px", cursor: "pointer",
  };

  const card = {
    background: t.cardBg, border: `1px solid ${t.border}`,
    borderRadius: "8px", padding: "20px", marginBottom: "24px",
  };

  const sectionHeading = {
    fontSize: "14px", fontWeight: 700, color: t.text,
    marginBottom: "16px", paddingBottom: "8px",
    borderBottom: `2px solid ${t.primary}`, display: "inline-block",
  };
  const handleUpdateAndNotify = async () => {
  try {
    // 1. Update complaint
    const updateResponse = await fetch(
      "https://76pd12y747.execute-api.ap-south-1.amazonaws.com/api/admin/update-status/{id}",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          complaint_id: 1,
          status: "Resolved",
        }),
      }
    );

    const updateData = await updateResponse.json();

    if (updateResponse.ok) {
      console.log("Update success:", updateData);

      // 2. Send notification
      const notifyResponse = await fetch(
        "https://76pd12y747.execute-api.ap-south-1.amazonaws.com/api/notify",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            user_id: 1,
            title: "Complaint Updated",
            message: "Your complaint has been resolved",
          }),
        }
      );

      const notifyData = await notifyResponse.json();

      console.log("Notification sent:", notifyData);
      alert("Update + Notification successful ✅");

    } else {
      alert("Update failed ❌");
    }

  } catch (error) {
    console.error("Error:", error);
    alert("Something went wrong");
  }
};

  const fieldLabel = {
    fontSize: "11px", fontWeight: 700, color: "#94a3b8",
    textTransform: "uppercase", letterSpacing: "0.07em",
    marginBottom: "6px", display: "block",
  };

  const TABLE_HEADERS = ["ID", "User", "Description", "Ward", "Date", "Status", "Details", "Action"];

  return (
    <div style={{ display: "flex", height: "100vh", background: t.bg, fontFamily: "'Segoe UI', sans-serif", color: t.text }}>
      <Sidebar setStatus={setStatusFilter} isOpen={isSidebarOpen} activeStatus={statusFilter} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <Header department={department} toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

        <div style={{ padding: "24px", flex: 1, overflowY: "auto" }}>

          {/* ── Stats Cards ── */}
          {!loading && (
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "16px",
              marginBottom: "24px",
            }}>
              {[
                { label: "Total Complaints", value: stats.total, color: "#3b82f6" },
                { label: "Pending", value: stats.pending, color: "#f59e0b" },
                { label: "In Progress", value: stats.inProgress, color: "#6366f1" },
                { label: "Resolved", value: stats.resolved, color: "#22c55e" },
              ].map((stat) => (
                <div key={stat.label} style={{
                  background: t.cardBg,
                  border: `1px solid ${t.border}`,
                  borderTop: `4px solid ${stat.color}`,
                  borderRadius: "8px",
                  padding: "16px 20px",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
                }}>
                  <div style={{ fontSize: "26px", fontWeight: 800, color: t.text, lineHeight: 1 }}>
                    {stat.value}
                  </div>
                  <div style={{ fontSize: "12px", color: t.muted, marginTop: "6px", fontWeight: 500 }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Recent Complaints */}
          <div style={card}>
            <span style={sectionHeading}>Recent Complaints</span>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                <thead>
                  <tr>
                    {TABLE_HEADERS.map((h) => (
                      <th key={h} style={{
                        padding: "10px 14px", fontWeight: 600,
                        textAlign: "left", whiteSpace: "nowrap",
                        background: t.headerBg, color: t.white, fontSize: "13px",
                      }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} style={{ padding: "28px", textAlign: "center", color: t.muted }}>
                        Loading complaints…
                      </td>
                    </tr>
                  ) : complaints.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ padding: "28px", textAlign: "center", color: t.muted }}>
                        No complaints found.
                      </td>
                    </tr>
                  ) : (
                    complaints.map((c, i) => {
                      const isSelected = selectedComplaint?.id === c.id;
                      return (
                        <tr key={c.id} style={{
                          background: isSelected ? "#eff6ff" : i % 2 === 0 ? t.white : "#f8fafc",
                          borderBottom: `1px solid ${t.border}`,
                        }}>
                          <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: "12px", color: t.muted }}>
                            {c.id?.slice(0, 10)}…
                          </td>
                          <td style={{ padding: "10px 14px" }}>{c.userId || c.user || "—"}</td>
                          <td style={{ padding: "10px 14px", maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {c.description}
                          </td>
                          <td style={{ padding: "10px 14px" }}>{c.ward || "—"}</td>
                          <td style={{ padding: "10px 14px", fontSize: "12px", color: t.muted, whiteSpace: "nowrap" }}>
                            {c.createdAt ? new Date(c.createdAt).toLocaleString() : "—"}
                          </td>
                          <td style={{ padding: "10px 14px" }}>
                            <span style={{ color: statusColor(c.status), fontWeight: 600, fontSize: "12px" }}>
                              {c.status || "Pending"}
                            </span>
                          </td>
                          <td style={{ padding: "10px 14px" }}>
                            <button
                              onClick={() => setModalComplaint(c)}
                              style={{
                                padding: "5px 12px", fontSize: "12px",
                                background: "#fff", color: t.text,
                                border: `1px solid ${t.border}`,
                                borderRadius: "6px", cursor: "pointer",
                                fontWeight: 600,
                              }}
                            >
                              View
                            </button>
                          </td>
                          <td style={{ padding: "10px 14px" }}>
                            <button
                              onClick={() => {
                                setSelectedComplaint(c);
                                setSectionStatus(c.status || "Pending");
                                setSectionRemarks("");
                                setNotifEmail(c.email || "");
                              }}
                              style={{
                                ...btnPrimary, padding: "5px 14px", fontSize: "12px",
                                background: isSelected ? t.btnDark : t.primary,
                              }}
                            >
                              {isSelected ? "Selected" : "Select"}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Update Complaint Status */}
          <div style={card}>
            <span style={sectionHeading}>Update Complaint Status</span>
            {!selectedComplaint ? (
              <p style={{ color: t.muted, fontSize: "13px", margin: 0 }}>
                Click <strong>Select</strong> on any complaint above to update its status here.
              </p>
            ) : (
              <div>
                <p style={{ fontSize: "13px", marginBottom: "6px" }}>
                  <strong>Complaint ID:</strong>{" "}
                  <span style={{ fontFamily: "monospace", color: t.muted }}>{selectedComplaint.id}</span>
                </p>
                <p style={{ fontSize: "13px", marginBottom: "16px" }}>
                  <strong>Description:</strong> {selectedComplaint.description}
                </p>

                <div style={{ marginBottom: "14px" }}>
                  <label style={fieldLabel}>Status</label>
                  <select
                    value={sectionStatus}
                    onChange={(e) => setSectionStatus(e.target.value)}
                    style={{ ...inputStyle, width: "200px" }}
                  >
                    <option value="">Select Status</option>
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <label style={fieldLabel}>Remarks (optional)</label>
                  <textarea
                    placeholder="Add any remarks or notes for the user..."
                    value={sectionRemarks}
                    onChange={(e) => setSectionRemarks(e.target.value)}
                    rows={3}
                    style={{ ...inputStyle, resize: "vertical", maxWidth: "480px" }}
                  />
                </div>

                {sectionStatus && (
                  <div style={{
                    background: "#f0fdf4", border: "1px solid #86efac",
                    borderRadius: "6px", padding: "10px 14px",
                    fontSize: "12px", color: "#15803d",
                    marginBottom: "14px", maxWidth: "480px",
                  }}>
                    <strong>Message to user:</strong> {generateStatusMessage(sectionStatus, sectionRemarks)}
                  </div>
                )}

                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button
                    onClick={handleSectionUpdate}
                    disabled={sectionUpdating || !sectionStatus}
                    style={{ ...btnPrimary, opacity: sectionUpdating || !sectionStatus ? 0.7 : 1 }}
                  >
                    {sectionUpdating ? "Updating…" : "Update + Notify"}
                  </button>
                  <button
                    onClick={() => { setSelectedComplaint(null); setSectionStatus(""); setSectionRemarks(""); }}
                    style={btnDark}
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Manual Notification */}
          <div style={card}>
            <span style={sectionHeading}>Send Manual Notification</span>
            <div style={{ maxWidth: "420px" }}>
              <div style={{ marginBottom: "10px" }}>
                <label style={fieldLabel}>User Email</label>
                <input
                  type="email"
                  placeholder="User Email"
                  value={notifEmail}
                  onChange={(e) => setNotifEmail(e.target.value)}
                  style={inputStyle}
                />
              </div>
              <div style={{ marginBottom: "12px" }}>
                <label style={fieldLabel}>Message</label>
                <textarea
                  placeholder="Enter custom message…"
                  value={notifMessage}
                  onChange={(e) => setNotifMessage(e.target.value)}
                  rows={4}
                  style={{ ...inputStyle, resize: "vertical" }}
                />
              </div>
              <button
                onClick={handleSendNotification}
                disabled={notifSending}
                style={{ ...btnPrimary, opacity: notifSending ? 0.7 : 1 }}
              >
                {notifSending ? "Sending…" : "Send Notification"}
              </button>
            </div>
          </div>

        </div>
      </div>

      <ComplaintModal
        complaint={modalComplaint}
        onClose={() => setModalComplaint(null)}
      />

      {toast && (
        <div style={{
          position: "fixed", bottom: "24px", right: "24px",
          background: toast.type === "error" ? "#fef2f2" : "#f0fdf4",
          border: `1px solid ${toast.type === "error" ? "#fca5a5" : "#86efac"}`,
          color: toast.type === "error" ? "#b91c1c" : "#15803d",
          borderRadius: "6px", padding: "10px 16px", fontSize: "13px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)", zIndex: 9999,
        }}>
          {toast.msg}
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;