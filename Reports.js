import React, { useState } from "react";
import api from "./api";

export default function Reports() {
  const [reports, setReports] = useState([]);
  const role = localStorage.getItem("role");

  const loadReports = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("Please login first");

      const res = await api.get("/reports", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReports(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      alert(err.response?.data || "Failed to load reports");
    }
  };

  return (
    <div>
      <h3>Reports</h3>
      <button onClick={loadReports}>Load Reports</button>

      {reports.length === 0 && <p>No reports found</p>}

      {reports.map((r) => (
        <div
          key={r.id}
          style={{ border: "1px solid gray", margin: "10px", padding: "5px" }}
        >
          <p>Type: {r.type}</p>
          <p>Date: {r.date}</p>
          <p>Vitals: {r.vitals}</p>
          <a
            href={`http://localhost:5000/download/${r.file}`}
            target="_blank"
            rel="noreferrer"
          >
            Download
          </a>

          {role === "OWNER" && (
            <div>
              <button>Share</button>
              <button>Vitals</button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
