"use client";

import { StatusBadge } from "@/components/shared/status-badge";
import { TablePagination } from "@/components/shared/table-pagination";
import { useToast } from "@/components/shared/toast-provider";
import { TABLE_CONFIG, UPLOAD_CONSTRAINTS } from "@/constants";
import { useIngestionBatches, useUploadEmailExport } from "@/hooks/useTreasury";
import { formatWatDateTime } from "@/utils/date";
import {
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  FileUp,
  FolderOpen,
  HardDrive,
  Image as ImageIcon,
  Mail,
  UploadCloud,
  X,
} from "lucide-react";
import { type DragEvent, type FormEvent, useEffect, useRef, useState } from "react";

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

function getFileFormatLabel(filename: string): string {
  const ext = filename.split(".").pop()?.toUpperCase();
  if (!ext) return "FILE";
  return ext === "JPEG" ? "JPG" : ext;
}

export default function IngestionPage() {
  const { showToast } = useToast();
  const { data: batches, isLoading } = useIngestionBatches();
  const uploadMutation = useUploadEmailExport();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [page, setPage] = useState(1);
  const [ingestProgress, setIngestProgress] = useState(0);

  useEffect(() => {
    if (!uploadMutation.isPending) return;
    setIngestProgress(14);
    const timer = window.setInterval(() => {
      setIngestProgress((prev) => {
        if (prev >= 92) return prev;
        const step = prev < 45 ? 11 : prev < 75 ? 6 : 2;
        return Math.min(92, prev + step);
      });
    }, 350);
    return () => window.clearInterval(timer);
  }, [uploadMutation.isPending]);

  const batchList = batches ?? [];
  const totalPages = Math.max(1, Math.ceil(batchList.length / TABLE_CONFIG.DEFAULT_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleBatches = batchList.slice(
    (safePage - 1) * TABLE_CONFIG.DEFAULT_PAGE_SIZE,
    safePage * TABLE_CONFIG.DEFAULT_PAGE_SIZE,
  );

  const handleFilePick = (file: File | undefined) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    const validExt = UPLOAD_CONSTRAINTS.ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
    if (!validExt) {
      showToast("error", "Supported files: .mbox, .csv, or screenshot (.png, .jpg, .webp).");
      return;
    }
    if (file.size > UPLOAD_CONSTRAINTS.MAX_SIZE_BYTES) {
      showToast("error", "File exceeds maximum 10 MB upload limit.");
      return;
    }
    setSelectedFile(file);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setIsDragging(false);
    const droppedFile = event.dataTransfer.files?.[0];
    handleFilePick(droppedFile);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleUpload = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedFile) {
      showToast("error", "Please select or drop a .mbox, .csv, or screenshot file first.");
      return;
    }

    try {
      const result = await uploadMutation.mutateAsync(selectedFile);
      setIngestProgress(100);
      showToast(
        "success",
        `Ingested ${result.postedCount} verified, ${result.quarantinedCount} quarantined, ${result.skippedDuplicateCount} skipped duplicates.`,
      );
      window.setTimeout(() => {
        setIngestProgress(0);
      }, 400);
      handleClearFile();
    } catch {
      setIngestProgress(0);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-on-surface">
          Email &amp; Screenshot Ingestion
        </h1>
      </div>

      <form
        onSubmit={handleUpload}
        className="bg-surface-container-lowest border border-outline-variant rounded-[12px] overflow-hidden"
      >
        <div className="p-5 sm:p-6">
          <input
            ref={fileInputRef}
            id="export-file-input"
            type="file"
            accept=".mbox,.csv,.png,.jpg,.jpeg,.webp"
            className="sr-only"
            onChange={(e) => handleFilePick(e.target.files?.[0])}
          />

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`rounded-[12px] border border-dashed transition-colors duration-150 ease-out ${
              isDragging
                ? "border-primary bg-secondary-container/40"
                : selectedFile
                  ? "border-primary/40 bg-surface-container-low"
                  : "border-outline bg-surface-container-low hover:border-primary/50"
            }`}
          >
            {selectedFile ? (
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start sm:items-center gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-[10px] bg-secondary-container text-primary flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-mono font-semibold text-on-surface truncate">
                        {selectedFile.name}
                      </p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-secondary-container text-primary text-[11px] font-mono font-semibold">
                        {getFileFormatLabel(selectedFile.name)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-on-surface-variant">
                      <span className="tabular-nums">{formatFileSize(selectedFile.size)}</span>
                      <span aria-hidden="true">•</span>
                      <span className="inline-flex items-center gap-1 text-success font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Ready to ingest
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  <label
                    htmlFor="export-file-input"
                    className="min-h-10 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-surface-container-lowest border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
                  >
                    <FileUp className="w-3.5 h-3.5" />
                    <span>Replace</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleClearFile}
                    disabled={uploadMutation.isPending}
                    title="Remove selected file"
                    aria-label="Remove selected file"
                    className="h-10 w-10 inline-flex items-center justify-center rounded-[10px] text-on-surface-variant hover:text-error hover:bg-surface-container-high transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="px-4 sm:px-6 py-9 sm:py-10 text-center space-y-5">
                {/* Fan-out format cluster */}
                <div
                  className="flex items-center justify-center gap-2 sm:gap-2.5 pt-1"
                  aria-hidden="true"
                >
                  <span className="hidden sm:inline-flex w-9 h-9 rounded-[10px] bg-surface-container-lowest border border-outline-variant text-on-surface-variant items-center justify-center -rotate-12 translate-y-1.5 shadow-xs">
                    <Mail className="w-4 h-4" />
                  </span>
                  <span className="w-9 h-9 rounded-[10px] bg-surface-container-lowest border border-outline-variant text-on-surface-variant inline-flex items-center justify-center -rotate-6 translate-y-0.5 shadow-xs">
                    <FolderOpen className="w-4 h-4" />
                  </span>
                  <span className="w-13 h-13 rounded-[14px] bg-primary text-on-primary ring-4 ring-primary/15 inline-flex items-center justify-center shadow-sm">
                    <UploadCloud className="w-6 h-6" />
                  </span>
                  <span className="w-9 h-9 rounded-[10px] bg-surface-container-lowest border border-outline-variant text-success inline-flex items-center justify-center rotate-6 translate-y-0.5 shadow-xs">
                    <FileSpreadsheet className="w-4 h-4" />
                  </span>
                  <span className="hidden sm:inline-flex w-9 h-9 rounded-[10px] bg-surface-container-lowest border border-outline-variant text-primary items-center justify-center rotate-12 translate-y-1.5 shadow-xs">
                    <ImageIcon className="w-4 h-4" />
                  </span>
                </div>

                <div className="space-y-1.5 max-w-lg mx-auto">
                  <p className="text-base font-semibold text-on-surface">
                    {isDragging
                      ? "Drop file here to prepare upload"
                      : "Drag & drop your bank alert export"}
                  </p>
                  <p className="text-xs font-medium text-on-surface-variant">
                    or click to browse from your computer
                  </p>
                  <p className="text-xs text-on-surface-variant leading-relaxed pt-1">
                    Plain-text/HTML email exports, structured bank statement CSVs, and alert
                    screenshots normalized to WAT (UTC+01:00)
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-on-surface-variant">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-surface-container-lowest border border-outline-variant">
                    <Mail className="w-3.5 h-3.5 text-on-surface-variant" aria-hidden="true" />
                    <span>.mbox</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-surface-container-lowest border border-outline-variant">
                    <FileSpreadsheet className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                    <span>.csv</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-surface-container-lowest border border-outline-variant">
                    <ImageIcon className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    <span>PNG / JPG / WebP</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-surface-container-lowest border border-outline-variant">
                    <HardDrive className="w-3.5 h-3.5 text-on-surface-variant" aria-hidden="true" />
                    <span>Max 10 MB</span>
                  </span>
                </div>

                <div className="pt-1">
                  <label
                    htmlFor="export-file-input"
                    className="min-h-11 inline-flex items-center gap-2 px-5 py-2.5 rounded-[10px] bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors duration-150 ease-out cursor-pointer"
                  >
                    <FileUp className="w-4 h-4" />
                    <span>Choose file</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="px-5 sm:px-6 py-3.5 border-t border-outline-variant bg-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {uploadMutation.isPending || ingestProgress > 0 ? (
            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-on-surface truncate">
                  {ingestProgress < 35
                    ? "Uploading export..."
                    : ingestProgress < 70
                      ? "Parsing & deduplicating emails..."
                      : ingestProgress < 100
                        ? "Reconciling WAT running balances..."
                        : "Ingestion complete"}
                </span>
                <span className="font-mono tabular-nums text-primary font-semibold shrink-0">
                  {ingestProgress}%
                </span>
              </div>
              <div
                role="progressbar"
                tabIndex={-1}
                aria-label="Email export ingestion progress"
                aria-valuenow={ingestProgress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out"
                  style={{ width: `${ingestProgress}%` }}
                />
              </div>
            </div>
          ) : (
            <p className="text-xs text-on-surface-variant">
              {selectedFile
                ? "Duplicates are automatically skipped; unmapped or malformed emails are quarantined."
                : "Select or drop an export file above to begin ingestion."}
            </p>
          )}
          <button
            type="submit"
            disabled={!selectedFile || uploadMutation.isPending}
            className="min-h-11 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[10px] bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors duration-150 ease-out cursor-pointer disabled:opacity-50 shrink-0"
          >
            <UploadCloud className="w-4 h-4" />
            <span>
              {uploadMutation.isPending ? `Ingesting (${ingestProgress}%)` : "Ingest email export"}
            </span>
          </button>
        </div>
      </form>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-[16px] overflow-hidden">
        <div className="px-6 py-4 border-b border-outline-variant bg-surface-container-low">
          <h2 className="text-base font-semibold text-on-surface">Ingestion batch history</h2>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            <div className="h-10 rounded-[10px] bg-surface-container-low" />
            <div className="h-10 rounded-[10px] bg-surface-container-low" />
          </div>
        ) : (batches ?? []).length === 0 ? (
          <p className="p-6 text-sm text-on-surface-variant">
            No ingestion batches recorded yet. Upload your first export above.
          </p>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low text-on-surface-variant border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Filename</th>
                  <th className="px-4 py-3 font-semibold">Format</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Total</th>
                  <th className="px-4 py-3 font-semibold text-right">Posted</th>
                  <th className="px-4 py-3 font-semibold text-right">Quarantined</th>
                  <th className="px-4 py-3 font-semibold text-right">Skipped</th>
                  <th className="px-4 py-3 font-semibold">Uploaded (WAT)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {visibleBatches.map((batch, index) => (
                  <tr key={batch.id} className="hover:bg-surface-container-low/60">
                    <td className="px-4 py-3 font-mono tabular-nums text-on-surface-variant whitespace-nowrap">
                      {(safePage - 1) * TABLE_CONFIG.DEFAULT_PAGE_SIZE + index + 1}
                    </td>
                    <td className="px-4 py-3 font-mono text-on-surface">{batch.filename}</td>
                    <td className="px-4 py-3 font-mono text-on-surface-variant">{batch.format}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={batch.status} />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">
                      {batch.totalEmails}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold text-success">
                      {batch.postedCount}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold text-error">
                      {batch.quarantinedCount}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-on-surface-variant">
                      {batch.skippedDuplicateCount}
                    </td>
                    <td className="px-4 py-3 font-mono text-on-surface-variant">
                      {formatWatDateTime(batch.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <TablePagination
              page={safePage}
              totalPages={totalPages}
              totalItems={batchList.length}
              itemLabel="batches"
              onPageChange={setPage}
            />
          </div>
        )}
      </section>
    </div>
  );
}
