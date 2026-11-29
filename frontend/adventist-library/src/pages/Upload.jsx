import { useState } from "react";
import api from "../api/axios";

export default function Upload() {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("Spirit of Prophecy");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(Date.now());
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const formData = new FormData();
    formData.append("title", title);
    formData.append("author", author);
    formData.append("category", category);
    if (description) formData.append("description", description);
    formData.append("file", file);

    try {
      const res = await api.post("/books/", formData);
      setMessage(
        res.data.status === "approved"
          ? "Book uploaded and published immediately!"
          : "Book submitted! Waiting for Admin approval before publishing."
      );
      setTitle("");
      setAuthor("");
      setDescription("");
      setFile(null);
      setFileKey(Date.now()); // Resets the file input field
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          err.response?.data?.detail ||
          "Upload failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Contribute a Book</h1>
      {message && (
        <div className="p-3 mb-4 bg-amber-100 text-amber-900 rounded">
          {message}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Book Title"
          required
          className="w-full p-2 border rounded"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Author"
          required
          className="w-full p-2 border rounded"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <select
          className="w-full p-2 border rounded"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option>Spirit of Prophecy</option>
          <option>Sabbath School &amp; Bible Study</option>
          <option>Health &amp; Temperance</option>
          <option>Adventist History</option>
          <option>Devotional</option>
        </select>
        <textarea
          placeholder="Short description..."
          className="w-full p-2 border rounded"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <input
          key={fileKey}
          type="file"
          accept=".pdf"
          required
          onChange={(e) => setFile(e.target.files[0])}
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-800 text-white py-2 rounded hover:bg-emerald-900 disabled:opacity-50"
        >
          {loading ? "Uploading..." : "Submit Book"}
        </button>
      </form>
    </div>
  );
}
