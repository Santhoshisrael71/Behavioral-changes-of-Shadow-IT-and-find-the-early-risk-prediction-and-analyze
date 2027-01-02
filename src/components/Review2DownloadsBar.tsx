import React, { useState } from 'react';
import {
  FileText,
  Presentation,
  FileCheck2,
  Download,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FolderArchive,
} from 'lucide-react';

type DownloadId = 'docx' | 'pptx' | 'pdf' | 'paper-docx' | 'github';

interface DownloadTarget {
  id: DownloadId;
  label: string;
  filename: string;
  endpoint: string;
  fallbackEndpoint: string;
  mime: string;
  magic: 'PK' | '%PDF';
}

const TARGETS: DownloadTarget[] = [
  {
    id: 'docx',
    label: 'Report (.docx)',
    filename: 'Shadow_IT_Review2_Report.docx',
    endpoint: '/api/download/report',
    fallbackEndpoint: '/downloads/Shadow_IT_Review2_Report.docx',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    magic: 'PK',
  },
  {
    id: 'pptx',
    label: 'PPT (.pptx)',
    filename: 'Shadow_IT_Review2_Presentation.pptx',
    endpoint: '/api/download/ppt',
    fallbackEndpoint: '/downloads/Shadow_IT_Review2_Presentation.pptx',
    mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    magic: 'PK',
  },
  {
    id: 'paper-docx',
    label: 'IEEE Paper (.docx)',
    filename: 'Shadow_IT_IEEE_Research_Paper.docx',
    endpoint: '/api/download/paper-docx',
    fallbackEndpoint: '/downloads/Shadow_IT_IEEE_Research_Paper.docx',
    mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    magic: 'PK',
  },
  {
    id: 'pdf',
    label: 'IEEE Paper (.pdf)',
    filename: 'Shadow_IT_IEEE_Research_Paper.pdf',
    endpoint: '/api/download/paper',
    fallbackEndpoint: '/downloads/Shadow_IT_IEEE_Research_Paper.pdf',
    mime: 'application/pdf',
    magic: '%PDF',
  },
  {
    id: 'github',
    label: 'GitHub Files (.zip)',
    filename: 'Shadow_IT_GitHub_Files.zip',
    endpoint: '/api/download/github',
    fallbackEndpoint: '/downloads/Shadow_IT_GitHub_Files.zip',
    mime: 'application/zip',
    magic: 'PK',
  },
];

async function fetchValidBlob(target: DownloadTarget): Promise<Blob> {
  const urls = [
    `${target.endpoint}?t=${Date.now()}`,
    `${target.fallbackEndpoint}?t=${Date.now()}`,
  ];

  let lastError = 'Download failed';

  for (const url of urls) {
    try {
      const res = await fetch(url, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!res.ok) {
        lastError = `Server returned HTTP ${res.status}`;
        continue;
      }
      const buffer = await res.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const isValidPk =
        target.magic === 'PK' &&
        bytes.length > 10000 &&
        bytes[0] === 0x50 &&
        bytes[1] === 0x4b;
      const isValidPdf =
        target.magic === '%PDF' &&
        bytes.length > 10000 &&
        bytes[0] === 0x25 &&
        bytes[1] === 0x50 &&
        bytes[2] === 0x44 &&
        bytes[3] === 0x46;

      if (!isValidPk && !isValidPdf) {
        lastError = 'Received HTML instead of document file';
        continue;
      }
      return new Blob([buffer], { type: target.mime });
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Network error';
    }
  }

  throw new Error(lastError);
}

export async function triggerReview2Download(
  id: DownloadId,
  onStatus?: (state: 'loading' | 'done' | 'error', msg?: string) => void
) {
  const target = TARGETS.find((t) => t.id === id);
  if (!target) return;

  onStatus?.('loading', `Preparing ${target.filename}...`);
  try {
    const blob = await fetchValidBlob(target);
    const objectUrl = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = target.filename;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 15000);

    onStatus?.(
      'done',
      `Downloaded ${target.filename} (${(blob.size / (1024 * 1024)).toFixed(2)} MB)`
    );
  } catch (err) {
    onStatus?.(
      'error',
      err instanceof Error ? err.message : 'Could not download file'
    );
  }
}

export const Review2DownloadsBar: React.FC = () => {
  const [busyId, setBusyId] = useState<DownloadId | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'done' | 'error';
    text: string;
    target?: DownloadTarget;
  } | null>(null);

  const handleClick = async (id: DownloadId) => {
    const target = TARGETS.find((t) => t.id === id);
    setBusyId(id);
    setFeedback(null);
    await triggerReview2Download(id, (state, msg) => {
      if (state === 'done' && msg) {
        setFeedback({ type: 'done', text: msg, target });
      } else if (state === 'error' && msg) {
        setFeedback({ type: 'error', text: msg, target });
      }
    });
    setBusyId(null);
  };

  return (
    <div className="no-print bg-forest-surface border border-forest-border rounded-lg p-3.5 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-forest-gold font-mono">
            Review 2 Deliverables
          </span>
          <span className="text-[11px] text-forest-dim">
            Saveetha Engineering College Format
          </span>
        </div>
        {feedback ? (
          <div
            className={`mt-1 flex flex-wrap items-center gap-1.5 text-xs ${
              feedback.type === 'done' ? 'text-forest-emerald' : 'text-forest-danger'
            }`}
          >
            {feedback.type === 'done' ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
            )}
            <span>{feedback.text}</span>
            {feedback.target && (
              <a
                href={feedback.target.endpoint}
                download={feedback.target.filename}
                className="underline underline-offset-2 text-forest-gold hover:text-forest-ink font-medium"
              >
                Click here to save directly
              </a>
            )}
          </div>
        ) : (
          <p className="mt-0.5 text-xs text-forest-muted">
            Save your Word report, presentation, IEEE paper (Word or PDF), or GitHub-ready project ZIP directly.
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => handleClick('docx')}
          disabled={busyId !== null}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-forest-elevated hover:bg-forest-border border border-forest-border-strong disabled:opacity-60 text-forest-ink text-xs font-medium transition-colors cursor-pointer"
        >
          {busyId === 'docx' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-forest-emerald" />
          ) : (
            <FileText className="h-3.5 w-3.5 text-forest-emerald" />
          )}
          <span>Report (.docx)</span>
          <Download className="h-3 w-3 text-forest-dim" />
        </button>

        <button
          type="button"
          onClick={() => handleClick('pptx')}
          disabled={busyId !== null}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-forest-elevated hover:bg-forest-border border border-forest-border-strong disabled:opacity-60 text-forest-ink text-xs font-medium transition-colors cursor-pointer"
        >
          {busyId === 'pptx' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-forest-gold" />
          ) : (
            <Presentation className="h-3.5 w-3.5 text-forest-gold" />
          )}
          <span>PPT (.pptx)</span>
          <Download className="h-3 w-3 text-forest-dim" />
        </button>

        <button
          type="button"
          onClick={() => handleClick('paper-docx')}
          disabled={busyId !== null}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-forest-elevated hover:bg-forest-border border border-forest-emerald/50 disabled:opacity-60 text-forest-emerald text-xs font-semibold transition-colors cursor-pointer"
        >
          {busyId === 'paper-docx' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FileText className="h-3.5 w-3.5" />
          )}
          <span>IEEE Paper (.docx)</span>
          <Download className="h-3 w-3 opacity-80" />
        </button>

        <button
          type="button"
          onClick={() => handleClick('pdf')}
          disabled={busyId !== null}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-forest-emerald hover:bg-forest-emerald-hover disabled:opacity-60 text-[#04110c] text-xs font-semibold transition-colors cursor-pointer"
        >
          {busyId === 'pdf' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FileCheck2 className="h-3.5 w-3.5" />
          )}
          <span>IEEE Paper (.pdf)</span>
          <Download className="h-3 w-3 opacity-80" />
        </button>

        <button
          type="button"
          onClick={() => handleClick('github')}
          disabled={busyId !== null}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-forest-gold hover:bg-[#e0b865] disabled:opacity-60 text-[#070d0b] text-xs font-semibold transition-colors cursor-pointer"
        >
          {busyId === 'github' ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <FolderArchive className="h-3.5 w-3.5" />
          )}
          <span>GitHub Files (.zip)</span>
          <Download className="h-3 w-3 opacity-80" />
        </button>
      </div>
    </div>
  );
};
