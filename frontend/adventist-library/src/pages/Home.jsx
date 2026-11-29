import { useEffect, useState } from "react";
import api from "../api/axios";
import PdfReaderModal from "../components/PdfReaderModal";

const CATEGORIES = [
  "All",
  "Spirit of Prophecy",
  "Sabbath School & Bible Study",
  "Health & Temperance",
  "Adventist History",
  "Devotional",
];

export default function Home() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [readingBook, setReadingBook] = useState(null);

  useEffect(() => {
    api
      .get("/books/")
      .then((res) => setBooks(res.data))
      .catch((err) => console.error("Error loading books:", err))
      .finally(() => setLoading(false));
  }, []);

  const filteredBooks = books.filter((b) => {
    const matchesCategory =
      selectedCategory === "All" || b.category === selectedCategory;
    const matchesSearch =
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      b.author.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-emerald-950">
          Adventist Digital Library
        </h1>
        <p className="text-gray-600 mt-1">
          Read online or download approved Spirit of Prophecy, Bible study, and
          health literature.
        </p>
      </div>

      <input
        type="text"
        placeholder="Search by title or author (e.g. Ellen G. White)..."
        className="w-full p-3 bg-white border rounded-lg mb-4 shadow-sm"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition ${
              selectedCategory === cat
                ? "bg-emerald-800 text-white"
                : "bg-white border text-gray-700 hover:bg-emerald-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-gray-500">Loading library catalog...</p>
      ) : filteredBooks.length === 0 ? (
        <div className="bg-white border rounded-lg p-8 text-center text-gray-500">
          No approved books found matching your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredBooks.map((book) => (
            <div
              key={book.uid}
              className="bg-white border rounded-lg p-5 shadow-sm flex flex-col justify-between"
            >
              <div>
                <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded">
                  {book.category}
                </span>
                <h2 className="text-xl font-bold mt-3 text-gray-900">
                  {book.title}
                </h2>
                <p className="text-gray-600 text-sm mb-3">By {book.author}</p>
                {book.description && (
                  <p className="text-gray-700 text-sm mb-4 line-clamp-3">
                    {book.description}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => setReadingBook(book)}
                  className="bg-amber-600 text-white font-medium py-2 rounded hover:bg-amber-700 transition"
                >
                  Read Online
                </button>
                <a
                  href={`http://localhost:8000/api/v1/books/${book.uid}/download`}
                  className="block text-center bg-emerald-800 text-white font-medium py-2 rounded hover:bg-emerald-900 transition"
                >
                  Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      <PdfReaderModal
        book={readingBook}
        pdfUrl={
          readingBook
            ? `http://localhost:8000/api/v1/books/${readingBook.uid}/view`
            : null
        }
        onClose={() => setReadingBook(null)}
      />
    </div>
  );
}
