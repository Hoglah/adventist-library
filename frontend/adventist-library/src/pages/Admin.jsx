import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import PdfReaderModal from "../components/PdfReaderModal";

const CATEGORIES = [
  "Spirit of Prophecy",
  "Sabbath School & Bible Study",
  "Health & Temperance",
  "Adventist History",
  "Devotional",
];

export default function Admin() {
  const [pending, setPending] = useState([]);
  const [approved, setApproved] = useState([]);
  const [editing, setEditing] = useState(null);
  const [preview, setPreview] = useState({ book: null, url: null });
  const [msg, setMsg] = useState("");

  const loadBooks = useCallback(async () => {
    try {
      const [p, a] = await Promise.all([api.get("/books/pending"), api.get("/books/")]);
      setPending(p.data);
      setApproved(a.data);
    } catch (e) {
      setMsg(e.response?.data?.detail || "Failed to load books");
    }
  }, []);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  const openPreview = async (book) => {
    const res = await api.get(`/books/${book.uid}/admin-preview`, { responseType: "blob" });
    setPreview({ book, url: URL.createObjectURL(res.data) });
  };

  const closePreview = () => {
    if (preview.url) URL.revokeObjectURL(preview.url);
    setPreview({ book: null, url: null });
  };

  const approveBook = async (uid) => {
    await api.patch(`/books/${uid}/approve`);
    setMsg("Book approved!");
    loadBooks();
  };

  const deleteBook = async (uid) => {
    if (!window.confirm("Delete this book permanently?")) return;
    await api.delete(`/books/${uid}`);
    setMsg("Book deleted.");
    loadBooks();
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    await api.put(`/books/${editing.uid}`, {
      title: editing.title,
      author: editing.author,
      category: editing.category,
      description: editing.description,
    });
    setEditing(null);
    setMsg("Book updated!");
    loadBooks();
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <Link to="/upload" className="bg-emerald-800 text-white px-4 py-2 rounded">
          + Add Book
        </Link>
      </div>

      {msg && <div className="p-3 bg-emerald-100 text-emerald-900 rounded">{msg}</div>}

      <section>
        <h2 className="text-2xl font-bold mb-3 text-amber-700">Pending ({pending.length})</h2>
        {pending.map((b) => (
          <div key={b.uid} className="flex justify-between items-center bg-white border p-4 rounded mb-2">
            <div>
              <h3 className="font-bold">{b.title}</h3>
              <p className="text-sm text-gray-600">{b.author} • {b.category}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => openPreview(b)} className="bg-amber-600 text-white px-3 py-1 rounded">Preview</button>
              <button onClick={() => approveBook(b.uid)} className="bg-green-600 text-white px-3 py-1 rounded">Approve</button>
              <button onClick={() => setEditing({ ...b })} className="bg-blue-600 text-white px-3 py-1 rounded">Edit</button>
              <button onClick={() => deleteBook(b.uid)} className="bg-red-600 text-white px-3 py-1 rounded">Reject</button>
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-3">Published ({approved.length})</h2>
        {approved.map((b) => (
          <div key={b.uid} className="flex justify-between items-center bg-white border p-4 rounded mb-2">
            <div>
              <h3 className="font-bold">{b.title}</h3>
              <p className="text-sm text-gray-600">{b.author} • {b.category}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => openPreview(b)} className="bg-amber-600 text-white px-3 py-1 rounded">Read</button>
              <button onClick={() => setEditing({ ...b })} className="bg-blue-600 text-white px-3 py-1 rounded">Edit</button>
              <button onClick={() => deleteBook(b.uid)} className="bg-red-600 text-white px-3 py-1 rounded">Delete</button>
            </div>
          </div>
        ))}
      </section>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={saveEdit} className="bg-white rounded-lg max-w-md w-full p-6 space-y-3">
            <h2 className="text-xl font-bold">Edit Book</h2>
            <input required className="w-full p-2 border rounded" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
            <input required className="w-full p-2 border rounded" value={editing.author} onChange={(e) => setEditing({ ...editing, author: e.target.value })} />
            <select className="w-full p-2 border rounded" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            <textarea className="w-full p-2 border rounded" value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 border rounded">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-emerald-800 text-white rounded">Save</button>
            </div>
          </form>
        </div>
      )}

      <PdfReaderModal book={preview.book} pdfUrl={preview.url} onClose={closePreview} />
    </div>
  );
}
