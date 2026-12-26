"use client";

import { StatusBadge } from "@/components/shared/status-badge";
import { TablePagination } from "@/components/shared/table-pagination";
import { useToast } from "@/components/shared/toast-provider";
import { TABLE_CONFIG, UPLOAD_CONSTRAINTS } from "@/constants";
import { useIngestionBatches, useUploadEmailExport } from "@/hooks/useTreasury";
import { formatWatDateTime } from "@/utils/date";
import { FileUp, UploadCloud } from "lucide-react";
import { type DragEvent, type FormEvent, useRef, useState } from "react";

export default function IngestionPage() {
  const { showToast } = useToast();
  const { data: batches, isLoading } = useIngestionBatches();
  const uploadMutation = useUploadEmailExport();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [page, setPage] = useState(1);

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

  const handleUpload = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedFile) {
      showToast("error", "Please select or drop a .mbox, .csv, or screenshot file first.");
      return;
    }

    const result = await uploadMutation.mutateAsync(selectedFile);
    showToast(
      "success",
      `Ingested ${result.postedCount} verified, ${result.quarantinedCount} quarantined, ${result.skippedDuplicateCount} skipped duplicates.`,
    );
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-on-surface">Email &amp; screenshot ingestion</h1>
      </div>

      <form
        onSubmit={handleUpload}
        className="bg-surface-container-lowest border border-outline-variant rounded-[24px] p-6 sm:p-8 space-y-5"
      >
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border border-dashed rounded-[16px] p-8 text-center space-y-3 transition-colors duration-150 ease-out ${
            isDragging
              ? "border-primary bg-surface-container"
              : "border-outline bg-surface-container-low"
          }`}
        >
          <div className="w-12 h-12 rounded-[12px] bg-secondary-container text-primary flex items-center justify-center mx-auto">
            <UploadCloud className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm font-semibold text-on-surface">
              {selectedFile
                ? selectedFile.name
                : isDragging
                  ? "Drop file here to prepare upload"
                  : "Drag & drop .mbox, .csv, or a bank alert screenshot"}
            </p>
            <p className="text-xs text-on-surface-variant mt-1">
              Supports plain-text/HTML emails and PNG/JPG/WebP screenshots in WAT (UTC+01:00) up to
              10 MB.
            </p>
          </div>
          <div>
            <label
              htmlFor="export-file-input"
              className="min-h-11 inline-flex items-center gap-2 px-4 py-2 rounded-[12px] bg-surface-container-lowest border border-outline-variant text-xs font-semibold text-on-surface hover:bg-surface-container-high cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              <span>Choose file</span>
            </label>
            <input
              ref={fileInputRef}
              id="export-file-input"
              type="file"
              accept=".mbox,.csv,.png,.jpg,.jpeg,.webp"
              className="sr-only"
              onChange={(e) => handleFilePick(e.target.files?.[0])}
            />
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={!selectedFile || uploadMutation.isPending}
            className="min-h-11 px-5 py-2.5 rounded-[12px] bg-primary hover:bg-primary-container text-on-primary text-sm font-semibold transition-colors duration-150 ease-out cursor-pointer disabled:opacity-50"
          >
            {uploadMutation.isPending ? "Ingesting export..." : "Ingest email export"}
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
