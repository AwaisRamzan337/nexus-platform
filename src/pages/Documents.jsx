import { useEffect, useRef, useState } from "react";
import PageHeader from "../components/PageHeader";
import SignaturePad from "../components/SignaturePad";

const STATUS_STYLES = {
  draft: "bg-slate/10 text-slate border-slate/30",
  "in review": "bg-gold/15 text-gold-dim border-gold/30",
  signed: "bg-success/10 text-success border-success/30",
};

function fileIcon(type) {
  if (type === "application/pdf") return "PDF";
  if (type?.includes("word")) return "DOC";
  if (type?.startsWith("image/")) return "IMG";
  return "FILE";
}

export default function Documents() {
  const [docs, setDocs] = useState([]);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [signingDoc, setSigningDoc] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    return () => {
      docs.forEach((d) => URL.revokeObjectURL(d.fileUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleFiles(fileList) {
    const newDocs = Array.from(fileList).map((file) => ({
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      type: file.type,
      size: file.size,
      fileUrl: URL.createObjectURL(file),
      status: "draft",
      uploadedAt: new Date().toLocaleDateString(),
      signature: null,
    }));
    setDocs((prev) => [...newDocs, ...prev]);
  }

  function handleInputChange(e) {
    if (e.target.files?.length) handleFiles(e.target.files);
    e.target.value = "";
  }

  function handleDrop(e) {
    e.preventDefault();
    if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
  }

  function setStatus(id, status) {
    setDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status } : d))
    );
  }

  function handleSignatureSave(dataUrl) {
    setDocs((prev) =>
      prev.map((d) =>
        d.id === signingDoc.id
          ? { ...d, signature: dataUrl, status: "signed" }
          : d
      )
    );
    setSigningDoc(null);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Milestone 4"
        title="Document Chamber"
        description="Upload deal documents, preview them, and collect signatures."
      />

      <div className="px-10 py-8">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-ink/20 rounded-sm p-10 text-center cursor-pointer hover:border-gold/50 transition-colors bg-white mb-8"
        >
          <p className="font-display text-ink text-lg mb-1">
            Drop files here, or click to upload
          </p>
          <p className="text-slate text-xs">
            PDF, Word documents, or images — stored locally for this session
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.doc,.docx,image/*"
            onChange={handleInputChange}
            className="hidden"
          />
        </div>

        {docs.length === 0 ? (
          <div className="border border-dashed border-ink/20 rounded-sm p-10 text-center text-slate">
            <p className="font-mono text-xs uppercase tracking-wider text-gold-dim mb-2">
              Empty
            </p>
            <p>No documents uploaded yet.</p>
          </div>
        ) : (
          <div className="bg-white border border-ink/10 rounded-sm divide-y divide-ink/10">
            {docs.map((d) => (
              <div
                key={d.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-mono text-[10px] tracking-wider text-gold-dim border border-gold/30 rounded-sm px-2 py-1 shrink-0">
                    {fileIcon(d.type)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-ink font-medium text-sm truncate">
                      {d.name}
                    </p>
                    <p className="text-slate-light text-xs mt-0.5">
                      Uploaded {d.uploadedAt} ·{" "}
                      {(d.size / 1024).toFixed(0)} KB
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-sm border font-mono uppercase ${STATUS_STYLES[d.status]}`}
                  >
                    {d.status}
                  </span>
                  <button
                    onClick={() => setPreviewDoc(d)}
                    className="text-xs px-3 py-1.5 rounded-sm bg-parchment-dim text-ink hover:bg-ink/10 transition-colors"
                  >
                    Preview
                  </button>
                  {d.status === "draft" && (
                    <button
                      onClick={() => setStatus(d.id, "in review")}
                      className="text-xs px-3 py-1.5 rounded-sm bg-gold/15 text-gold-dim border border-gold/30 hover:bg-gold/25 transition-colors"
                    >
                      Send for review
                    </button>
                  )}
                  {d.status === "in review" && (
                    <button
                      onClick={() => setSigningDoc(d)}
                      className="text-xs px-3 py-1.5 rounded-sm bg-success/10 text-success border border-success/30 hover:bg-success/20 transition-colors"
                    >
                      Sign
                    </button>
                  )}
                  {d.status === "signed" && d.signature && (
                    <img
                      src={d.signature}
                      alt="signature"
                      className="h-8 border border-ink/10 rounded-sm bg-white"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {previewDoc && (
        <div
          className="fixed inset-0 bg-ink/70 flex items-center justify-center p-6 z-50"
          onClick={() => setPreviewDoc(null)}
        >
          <div
            className="bg-white rounded-sm max-w-3xl w-full max-h-[85vh] overflow-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <p className="font-display text-ink text-lg truncate pr-4">
                {previewDoc.name}
              </p>
              <button
                onClick={() => setPreviewDoc(null)}
                className="text-slate hover:text-ink shrink-0"
              >
                Close ✕
              </button>
            </div>

            {previewDoc.type === "application/pdf" ? (
              <iframe
                src={previewDoc.fileUrl}
                title={previewDoc.name}
                className="w-full h-[60vh] border border-ink/10 rounded-sm"
              />
            ) : previewDoc.type?.startsWith("image/") ? (
              <img
                src={previewDoc.fileUrl}
                alt={previewDoc.name}
                className="max-w-full rounded-sm border border-ink/10"
              />
            ) : (
              <div className="border border-dashed border-ink/20 rounded-sm p-10 text-center text-slate">
                <p className="mb-2">No inline preview for this file type.</p>
                <a
                  href={previewDoc.fileUrl}
                  download={previewDoc.name}
                  className="text-gold-dim underline text-sm"
                >
                  Download to view
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {signingDoc && (
        <div className="fixed inset-0 bg-ink/70 flex items-center justify-center p-6 z-50">
          <SignaturePad
            onSave={handleSignatureSave}
            onCancel={() => setSigningDoc(null)}
          />
        </div>
      )}
    </div>
  );
}
