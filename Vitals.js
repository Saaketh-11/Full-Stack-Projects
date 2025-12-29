import api from "./api";

export default function Vitals() {
  const addVitals = async () => {
    const token = localStorage.getItem("token");
    if (!token) return alert("Please login first");

    await api.post(
      "/vitals",
      { type: "BP", value: "120/80", date: "2025-01-01" },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert("Vitals Added");
  };

  return <button onClick={addVitals}>Add Vitals</button>;
}
