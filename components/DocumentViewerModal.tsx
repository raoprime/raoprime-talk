import React, { useState, useEffect, useRef } from 'react';
import { UploadedDocument } from '../types';
import { X, ChevronLeft, ChevronRight, MessageSquare, FileText, Search, Maximize2, ZoomIn, ZoomOut, Download, AlertCircle } from 'lucide-react';
import { Document, Page, pdfjs } from 'react-pdf';
// @ts-ignore
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker || `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import { saveDocument } from '../services/documentStorage';
import DocumentChat from './DocumentChat';

// Setup worker


interface Props {
  document: UploadedDocument;
  onClose: () => void;
  onUpdate: (doc: UploadedDocument) => void;
}

export default function DocumentViewerModal({ document, onClose, onUpdate }: Props) {
  const [numPages, setNumPages] = useState<number>(document.pageCount || 1);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1.0);
  const [activeTab, setActiveTab] = useState<'view' | 'chat'>('chat');

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    if (document.pageCount !== numPages) {
      const updated = { ...document, pageCount: numPages };
      saveDocument(updated);
      onUpdate(updated);
    }
  }

  const changePage = (offset: number) => {
    setPageNumber(prev => Math.min(Math.max(1, prev + offset), numPages));
  };

  const jumpToPage = (page: number) => {
    setPageNumber(Math.min(Math.max(1, page), numPages));
    setActiveTab('view');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--bg-app)] flex flex-col max-w-md mx-auto border-x border-white/5 shadow-2xl">
      {/* Header */}
      <div className="flex flex-col border-b border-white/5 bg-[var(--bg-app)] pt-[env(safe-area-inset-top)] shrink-0">
        <div className="flex items-center justify-between p-3">
          <div className="flex items-center gap-3 overflow-hidden">
            <button onClick={onClose} className="p-2 text-neutral-400 hover:text-white rounded-full hover:bg-white/10 transition-colors shrink-0">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-white truncate">{document.filename}</h2>
              <p className="text-[12px] text-neutral-400">{numPages} pages • Intelligence Engine Active</p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <div className="flex bg-[var(--bg-surface)] p-1 rounded-lg border border-white/5">
              <button 
                onClick={() => setActiveTab('view')}
                className={`p-1.5 rounded-md transition-colors ${activeTab === 'view' ? 'bg-blue-600 text-white' : 'text-neutral-400 hover:text-white'}`}
              >
                <FileText className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setActiveTab('chat')}
                className={`p-1.5 rounded-md transition-colors ${activeTab === 'chat' ? 'bg-blue-600 text-white' : 'text-neutral-400 hover:text-white'}`}
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 relative overflow-hidden bg-[#111] flex flex-col">
        {activeTab === 'view' ? (
          <div className="flex-1 flex flex-col overflow-hidden relative">
            <div className="flex-1 overflow-auto flex justify-center p-4">
              <Document
                file={document.dataUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                loading={
                  <div className="flex items-center justify-center h-full text-neutral-500">
                    Loading PDF...
                  </div>
                }
                error={
                  <div className="flex flex-col items-center justify-center h-full text-red-400 gap-2">
                    <AlertCircle className="w-8 h-8" />
                    <p>Failed to load PDF</p>
                  </div>
                }
              >
                <Page 
                  pageNumber={pageNumber} 
                  scale={scale} 
                  className="shadow-2xl shadow-black/50"
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                />
              </Document>
            </div>
            
            {/* PDF Controls */}
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-[var(--bg-surface-hover)]/90 backdrop-blur-md border border-white/10 p-2 rounded-xl shadow-2xl">
              <button onClick={() => changePage(-1)} disabled={pageNumber <= 1} className="p-2 text-white disabled:opacity-30 hover:bg-white/10 rounded-lg">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-medium text-white px-2">
                {pageNumber} / {numPages}
              </span>
              <button onClick={() => changePage(1)} disabled={pageNumber >= numPages} className="p-2 text-white disabled:opacity-30 hover:bg-white/10 rounded-lg">
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="w-px h-6 bg-white/10 mx-1"></div>
              <button onClick={() => setScale(s => Math.max(0.5, s - 0.2))} className="p-2 text-white hover:bg-white/10 rounded-lg">
                <ZoomOut className="w-4 h-4" />
              </button>
              <button onClick={() => setScale(s => Math.min(3, s + 0.2))} className="p-2 text-white hover:bg-white/10 rounded-lg">
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <DocumentChat document={document} onJumpToPage={jumpToPage} />
        )}
      </div>
    </div>
  );
}
