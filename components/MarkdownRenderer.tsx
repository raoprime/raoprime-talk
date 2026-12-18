import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Copy, Check, Terminal } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  isAi?: boolean;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, isAi = true }) => {
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null);

  const handleCopyCode = (codeText: string, index: number) => {
    navigator.clipboard?.writeText(codeText).catch(() => {});
    setCopiedCodeIndex(index);
    setTimeout(() => setCopiedCodeIndex(null), 1800);
  };

  let codeBlockCounter = 0;

  return (
    <div
      className={`markdown-body text-[15.5px] leading-[1.65] tracking-[-0.005em] ${
        isAi ? 'text-[var(--text-primary)] font-normal' : 'text-[var(--user-bubble-text)] font-medium'
      }`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1
              className={`font-display text-[18px] font-bold mt-4 mb-2 pb-1.5 border-b ${
                isAi
                  ? 'text-[var(--text-primary)] border-[var(--border-subtle)]'
                  : 'text-white border-white/25'
              } first:mt-0`}
            >
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2
              className={`font-display text-[16.5px] font-bold mt-3.5 mb-1.5 first:mt-0 ${
                isAi ? 'text-[var(--text-primary)]' : 'text-white'
              }`}
            >
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3
              className={`font-display text-[15.5px] font-bold mt-3 mb-1 first:mt-0 ${
                isAi ? 'text-[var(--text-primary)]' : 'text-white'
              }`}
            >
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="mb-2.5 last:mb-0 whitespace-pre-wrap leading-[1.65]">{children}</p>
          ),
          ul: ({ children }) => (
            <ul className="list-disc list-outside ml-5 space-y-1.5 mb-3 last:mb-0">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-outside ml-5 space-y-1.5 mb-3 last:mb-0">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-[1.6] pl-0.5">{children}</li>,
          strong: ({ children }) => (
            <strong className={`font-bold ${isAi ? 'text-[var(--text-primary)]' : 'text-white'}`}>
              {children}
            </strong>
          ),
          em: ({ children }) => (
            <em className={`italic ${isAi ? 'text-[var(--text-secondary)]' : 'text-white/90'}`}>
              {children}
            </em>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className={`underline underline-offset-2 font-medium transition-opacity hover:opacity-80 ${
                isAi ? 'text-[var(--accent-primary)]' : 'text-white'
              }`}
            >
              {children}
            </a>
          ),
          hr: () => (
            <hr
              className={`my-3 border-t ${
                isAi ? 'border-[var(--border-subtle)]' : 'border-white/25'
              }`}
            />
          ),
          blockquote: ({ children }) => (
            <blockquote
              className={`border-l-[3px] pl-3.5 my-3 py-1 rounded-r-xl ${
                isAi
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-light)] text-[var(--text-primary)]'
                  : 'border-white/60 bg-white/10 text-white'
              }`}
            >
              {children}
            </blockquote>
          ),
          table: ({ children }) => (
            <div className="overflow-x-auto my-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)]">
              <table className="min-w-full text-[13.5px] text-left divide-y divide-[var(--border-subtle)]">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-[var(--bg-input)] text-[var(--text-primary)] font-semibold">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-3.5 py-2.5 border-r border-[var(--border-subtle)] last:border-0 whitespace-nowrap">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3.5 py-2 border-r border-[var(--border-subtle)] last:border-0 text-[var(--text-primary)]">
              {children}
            </td>
          ),
          tr: ({ children }) => (
            <tr className="even:bg-[var(--bg-input)]/40 hover:bg-[var(--bg-surface-hover)]/60 transition-colors">
              {children}
            </tr>
          ),
          code({ inline, className, children, ...props }: any) {
            const match = /language-([\w-]+)/.exec(className || '');
            const codeString = String(children).replace(/\n$/, '');
            const isBlock = !inline && (Boolean(match) || codeString.includes('\n'));
            const currentIdx = codeBlockCounter++;

            if (isBlock) {
              return (
                <div className="my-3 rounded-2xl bg-[#0B1016] border border-white/[0.14] overflow-hidden shadow-sm">
                  <div className="flex items-center justify-between px-3.5 py-2 bg-[#141B24] border-b border-white/[0.1]">
                    <span className="flex items-center gap-1.5 text-[#C7D2DE] font-mono text-[12px] font-semibold lowercase">
                      <Terminal className="w-3.5 h-3.5 text-[#00C298]" />
                      {match ? match[1] : 'code'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(codeString, currentIdx)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] font-semibold bg-white/[0.08] hover:bg-white/[0.15] text-[#E9EDEF] transition-colors ios-press"
                    >
                      {copiedCodeIndex === currentIdx ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#00C298]" />
                          <span className="text-[#00C298]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#C7D2DE]" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3.5 overflow-x-auto text-[#E9EDEF] font-mono text-[13px] leading-[1.6]">
                    <code>{codeString}</code>
                  </pre>
                </div>
              );
            }

            return (
              <code
                className={`font-mono text-[13.5px] px-1.5 py-0.5 rounded-md ${
                  isAi
                    ? 'bg-[var(--bg-input)] text-[var(--accent-primary)] border border-[var(--border-subtle)]'
                    : 'bg-black/20 text-white'
                }`}
                {...props}
              >
                {children}
              </code>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
