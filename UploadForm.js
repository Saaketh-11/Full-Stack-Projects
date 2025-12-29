import { useState } from "react";
import api from "./api";

export default function UploadForm() {
  const [file, setFile] = useState(null);
  const [type, setType] = useState("");
  const [date, setDate] = useState("");
  const [vitals, setVitals] = useState("");
  const [category, setCategory] = useState("");

  const upload = async () => {
    if (!file) return alert("Select a file");
    const token = localStorage.getItem("token");
    if (!token) return alert("Please login first");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);
    formData.append("date", date);
    formData.append("vitals", vitals);
    formData.append("category", category);

    try {
      await api.post("/upload", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      alert("File uploaded successfully");
    } catch (err) {
      alert(err.response?.data || "Upload failed");
    }
  };

  return (
    <div>
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <input
        type="text"
        placeholder="Type"
        value={type}
        onChange={(e) => setType(e.target.value)}
      />
      <input
        type="text"
        placeholder="Vitals"
        value={vitals}
        onChange={(e) => setVitals(e.target.value)}
      />
      <input
        type="text"
        placeholder="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      />
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />
      <button onClick={upload}>Upload Report</button>
    </div>
  );
}
