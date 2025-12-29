import api from "./api";

export const uploadReport = async (file, type, date, vitals, category) => {
  const token = localStorage.getItem("token");
  if (!token) return alert("Please login first");

  if (!file || !type || !date) return alert("File, type, and date are required");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", type);
  formData.append("date", date);
  formData.append("vitals", vitals || "");
  formData.append("category", category || "");

  try {
    const res = await api.post("/upload", formData, {
      headers: { 
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data"
      },
    });
    alert(res.data); // "Report Uploaded"
  } catch (err) {
    alert(err.response?.data || "Upload failed");
  }
};
