import React, { useState, useEffect, useRef } from 'react';
import { UploadedDocument } from '../types';
import { saveDocument, loadAllDocuments, deleteDocument } from '../services/documentStorage';
import {
  FileText,
  Upload,
  Plus,
  Trash2,
  File,
  MessageSquare,
  AlertCircle,
  Check,
  X,
} from 'lucide-react';
import DocumentViewerModal from './DocumentViewerModal';
import GlobalDocumentChat from './GlobalDocumentChat';

export default function DocumentsWorkspace() {
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<UploadedDocument | null>(null);
  const [showGlobalChat, setShowGlobalChat] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadAllDocuments().then((docs) => {
      setDocuments(docs.sort((a, b) => b.uploadDate - a.uploadDate));
      setIsLoading(false);
    });
  }, []);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadError(null);
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type !== 'application/pdf') {
        setUploadError('Only PDF files are supported currently.');
        continue;
      }

      const reader = new FileReader();
      reader.onload = async (event) => {
        const dataUrl = event.target?.result as string;

        const newDoc: UploadedDocument = {
          id: `doc_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
          filename: file.name,
          fileSize: file.size,
          pageCount: 0,
          uploadDate: Date.now(),
          dataUrl: dataUrl,
          indexState: 'ready',
          mimeType: file.type,
        };

        await saveDocument(newDoc);
        setDocuments((prev) => [newDoc, ...prev]);
      };
      reader.readAsDataURL(file);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const confirmDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    await deleteDocument(id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    setPendingDeleteId(null);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-[26px] md:text-[28px] font-bold text-[var(--text-primary)] tracking-tight leading-tight flex items-center gap-2">
            <FileText className="w-6 h-6 text-[var(--accent-primary)]" strokeWidth={2} />
            <span>Documents</span>
          </h2>
          <p className="text-[14px] text-[var(--text-secondary)] mt-0.5">Upload PDFs to analyze, summarize, and compare</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowGlobalChat(true)}
            className="h-9 px-3.5 rounded-xl bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] border border-[var(--border-subtle)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ios-press"
            title="Compare Documents"
          >
            <MessageSquare className="w-3.5 h-3.5 text-blue-500" strokeWidth={2} />
            <span className="hidden sm:inline">Compare</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="h-9 px-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ios-press"
          >
            <Plus className="w-4 h-4" strokeWidth={2.2} />
            <span>Upload PDF</span>
          </button>

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="application/pdf"
            multiple
            className="hidden"
          />
        </div>
      </div>

      {/* Inline Upload Error Banner */}
      {uploadError && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-xs flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} />
            {uploadError}
          </span>
          <button onClick={() => setUploadError(null)} className="p-1 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Body */}
      {isLoading ? (
        <div className="text-center text-xs text-[var(--text-muted)] py-12">Loading documents...</div>
      ) : documents.length === 0 ? (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl flex flex-col items-center justify-center py-14 px-6 text-center">
          <div className="w-14 h-14 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex items-center justify-center mb-4">
            <Upload className="w-6 h-6 text-blue-500" strokeWidth={1.85} />
          </div>
          <h3 className="font-display text-base font-bold text-[var(--text-primary)] mb-1">No documents uploaded</h3>
          <p className="text-xs text-[var(--text-secondary)] max-w-xs leading-relaxed">
            Upload PDF reports, contracts, or lab results to inspect and discuss them directly.
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold text-xs inline-flex items-center gap-2 transition-colors ios-press"
          >
            <Upload className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Select PDF File</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {documents.map((doc) => {
            const isConfirming = pendingDeleteId === doc.id;
            return (
              <div
                key={doc.id}
                onClick={() => setSelectedDoc(doc)}
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] rounded-2xl p-4 flex flex-col gap-3 cursor-pointer transition-colors group"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center justify-center shrink-0">
                      <File className="w-5 h-5 text-red-400" strokeWidth={1.85} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">{doc.filename}</h3>
                      <p className="text-[12px] font-mono-tabular text-[var(--text-muted)] mt-0.5">
                        {(doc.fileSize / 1024 / 1024).toFixed(2)} MB · {new Date(doc.uploadDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  {isConfirming ? (
                    <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={(e) => confirmDelete(e, doc.id)}
                        className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center"
                        title="Confirm Delete"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); setPendingDeleteId(null); }}
                        className="w-7 h-7 rounded-lg bg-[var(--bg-surface-hover)] text-[var(--text-secondary)] flex items-center justify-center"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPendingDeleteId(doc.id);
                      }}
                      className="w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors shrink-0"
                      title="Delete Document"
                      aria-label="Delete Document"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.85} />
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] text-xs">
                  <span className="text-emerald-500 font-medium">Ready</span>
                  <span className="font-semibold text-blue-500 inline-flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" strokeWidth={2} />
                    Open
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showGlobalChat && <GlobalDocumentChat onClose={() => setShowGlobalChat(false)} />}
      {selectedDoc && (
        <DocumentViewerModal
          document={selectedDoc}
          onClose={() => setSelectedDoc(null)}
          onUpdate={(updatedDoc) => {
            setDocuments((prev) => prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d)));
          }}
        />
      )}
    </div>
  );
}
