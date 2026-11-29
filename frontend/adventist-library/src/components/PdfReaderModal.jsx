import { API_BASE_URL } from "../api/axios";

export default function PdfReaderModal({ book, pdfUrl, onClose }) {
  if (!book || !pdfUrl) return null;

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-5xl h-[92vh] sm:h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-3 bg-emerald-950 text-white gap-2">
          <div className="min-w-0">
            <h3 className="font-bold text-base sm:text-lg truncate">
              {book.title}
            </h3>
            <p className="text-xs text-emerald-200 truncate">
              By {book.author} • {book.category}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              className="bg-amber-600 hover:bg-amber-700 text-xs font-medium px-3 py-1.5 rounded"
            >
              Open Full Screen
            </a>

            {book.status === "approved" && (
              <a
                href={`${API_BASE_URL}/books/${book.uid}/download`}
                className="bg-emerald-700 hover:bg-emerald-600 text-xs font-medium px-3 py-1.5 rounded"
              >
                Download
              </a>
            )}

            <button
              onClick={onClose}
              className="bg-red-600 hover:bg-red-700 text-xs font-bold px-3 py-1.5 rounded"
            >
              Close
            </button>
          </div>
        </div>

        {/* Built-in Browser PDF Viewer */}
        <iframe
          src={pdfUrl}
          title={book.title}
          className="w-full flex-1 border-0"
        />
      </div>
    </div>
  );
}
