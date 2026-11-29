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
      const [p, a] = await Promise.all([
        api.get("/books/pending"),
        api.get("/books/"),
      ]);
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
    const res = await api.get(`/books/${book.uid}/admin-preview`, {
      responseType: "blob",
    });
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
    <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <h1 className="text-2xl sm:text-3xl font-bold">Admin Dashboard</h1>
        <Link
          to="/upload"
          className="bg-emerald-800 text-white px-4 py-2 rounded text-center hover:bg-emerald-900"
        >
          + Add Book
        </Link>
      </div>

      {msg && (
        <div className="p-3 bg-emerald-100 text-emerald-900 rounded text-sm">
          {msg}
        </div>
      )}

      <section>
        <h2 className="text-xl sm:text-2xl font-bold mb-3 text-amber-700">
          Pending ({pending.length})
        </h2>
        {pending.map((b) => (
          <div
            key={b.uid}
            className="flex flex-col sm:flex-row sm:justify-between sm:items-center bg-white border p-4 rounded mb-3 gap-3 shadow-sm"
          >
            <div>
              <h3 className="font-bold text-base sm:text-lg">{b.title}</h3>
              <p className="text-sm text-gray-600">
                {b.author} • {b.category}
              </p>
            </div>
            <div className="grid grid-cols-2 sm:flex gap-2">
              <button
                onClick={() => openPreview(b)}
                className="bg-amber-600 text-white px-3 py-1.5 rounded text-sm"
              >
                Preview
              </button>
              <button
                onClick={() => approveBook(b.uid)}
                className="bg-green-600 text-white px-3 py-1.5 rounded text-sm"
              >
                Approve
              </button>
              <button
                onClick={() => setEditing({ ...b })}
                className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => deleteBook(b.uid)}
                className="bg-red-600 text-white px-3 py-1.5 rounded text-sm"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </section>

      <section>
        <h2 className="text-xl sm:text-2xl font-bold mb-3">
          Published ({approved.length})
        </h2>
        {approved.map((b) => (
          <div
            key={b.uid}
            className="flex flex-col sm:flex-row sm:justify-between sm:items-center bg-white border p-4 rounded mb-3 gap-3 shadow-sm"
          >
            <div>
              <h3 className="font-bold text-base sm:text-lg">{b.title}</h3>
              <p className="text-sm text-gray-600">
                {b.author} • {b.category}
              </p>
            </div>
            <div className="grid grid-cols-3 sm:flex gap-2">
              <button
                onClick={() => openPreview(b)}
                className="bg-amber-600 text-white px-3 py-1.5 rounded text-sm"
              >
                Read
              </button>
              <button
                onClick={() => setEditing({ ...b })}
                className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm"
              >
                Edit
              </button>
              <button
                onClick={() => deleteBook(b.uid)}
                className="bg-red-600 text-white px-3 py-1.5 rounded text-sm"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </section>

      {editing && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={saveEdit}
            className="bg-white rounded-lg max-w-md w-full p-5 space-y-3"
          >
            <h2 className="text-xl font-bold">Edit Book</h2>
            <input
              required
              className="w-full p-2.5 border rounded"
              value={editing.title}
              onChange={(e) =>
                setEditing({ ...editing, title: e.target.value })
              }
            />
            <input
              required
              className="w-full p-2.5 border rounded"
              value={editing.author}
              onChange={(e) =>
                setEditing({ ...editing, author: e.target.value })
              }
            />
            <select
              className="w-full p-2.5 border rounded"
              value={editing.category}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value })
              }
            >
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <textarea
              className="w-full p-2.5 border rounded"
              value={editing.description || ""}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-emerald-800 text-white rounded"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}

      <PdfReaderModal
        book={preview.book}
        pdfUrl={preview.url}
        onClose={closePreview}
      />
    </div>
  );
}
