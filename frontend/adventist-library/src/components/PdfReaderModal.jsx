export default function PdfReaderModal({ book, pdfUrl, onClose }) {
  if (!book || !pdfUrl) return null;

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg w-full max-w-5xl h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-3 bg-emerald-950 text-white">
          <div>
            <h3 className="font-bold text-lg">{book.title}</h3>
            <p className="text-xs text-emerald-200">
              By {book.author} • {book.category}
            </p>
          </div>
          <div className="flex items-center space-x-3">
            {book.status === "approved" && (
              <a
                href={`http://localhost:8000/api/v1/books/${book.uid}/download`}
                className="bg-emerald-700 hover:bg-emerald-600 text-xs font-medium px-3 py-1.5 rounded"
              >
                Download PDF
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
