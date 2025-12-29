import api from "./api";

export default function Upload() {
  const upload = async e => {
    const form = new FormData();
    form.append("file", e.target.files[0]);
    form.append("type", "Blood Test");
    form.append("date", "2025-01-01");
    form.append("vitals", "Sugar");

    await api.post("/upload", form, {
      headers: { Authorization: localStorage.getItem("token") }
    });

    alert("Uploaded");
  };

  return <input type="file" onChange={upload} />;
}
