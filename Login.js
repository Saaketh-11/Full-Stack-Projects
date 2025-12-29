import React, { useState } from "react";
import axios from "axios";

function Login() {
  // ✅ State variables
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  // ✅ Login function
  const login = async () => {
    try {
      const res = await axios.post("/login", {
        email,
        password
      });

      localStorage.setItem("token", res.data.token);
      setMessage("Login successful");
    } catch (err) {
      setMessage(err.response?.data || "Login failed");
    }
  };

  return (
    <div>
      <h2>Login</h2>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
      /><br/>

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={e => setPassword(e.target.value)}
      /><br/>

      <button onClick={login}>Login</button>

      <p>{message}</p>
    </div>
  );
}

export default Login;
