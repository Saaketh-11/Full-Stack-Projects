import React, { useState } from "react";
import api from "./api";   // ✅ USE api.js

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("OWNER");
  const [message, setMessage] = useState("");

  const register = async () => {
    if (!name || !email || !password) {
      setMessage("All fields are required");
      return;
    }

    try {
      const res = await api.post("/register", {
        name,
        email,
        password,
        role,
      });

      setMessage(res.data);
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      setMessage(err.response?.data || "Register failed");
    }
  };

  return (
    <div>
      <h2>Register</h2>

      <input
        placeholder="Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
      /><br />

      <input
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      /><br />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      /><br />

      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="OWNER">Owner</option>
        <option value="VIEWER">Viewer</option>
      </select><br />

      <button onClick={register}>Register User</button>

      <p>{message}</p>
    </div>
  );
}

export default Register;
