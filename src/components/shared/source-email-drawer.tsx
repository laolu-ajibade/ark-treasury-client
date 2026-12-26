"use client";

import { useSourceEmail } from "@/hooks/useTreasury";
import type { SourceEmailDrawerProps } from "@/types";
import { Mail, X } from "lucide-react";
import { useEffect, useState } from "react";

export function SourceEmailDrawer({ transactionId, onClose }: SourceEmailDrawerProps) {
  const { data, isLoading } = useSourceEmail(transactionId);
  const [viewMode, setViewMode] = useState<"text" | "html">("text");

  useEffect(() => {
    if (!transactionId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [transactionId, onClose]);

  if (!transactionId) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-on-background/40">
      <dialog
        open
        aria-label="Source email inspector"
        className="m-0 ml-auto w-full max-w-2xl bg-surface-container-lowest border-l border-outline-variant h-dvh flex flex-col shadow-elevated p-0 text-left"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-outline-variant bg-surface-container-low">
          <div className="flex items-center gap-2.5">
            <Mail className="w-5 h-5 text-primary" />
            <div>
              <h2 className="text-base font-semibold text-on-surface">Source email inspector</h2>
              <p className="text-xs text-on-surface-variant font-mono">
                {data?.messageId ?? transactionId}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close source email inspector"
            onClick={onClose}
            className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-[10px] hover:bg-surface-container-high text-on-surface cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-24 rounded-[12px] bg-surface-container-low border border-outline-variant" />
              <div className="h-64 rounded-[12px] bg-surface-container-low border border-outline-variant" />
            </div>
          ) : data ? (
            <>
              <div className="bg-surface-container-low border border-outline-variant rounded-[12px] p-4 space-y-2 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <span className="text-on-surface-variant">From: </span>
                    <span className="font-mono text-on-surface break-all">{data.fromAddress}</span>
                  </div>
                  <div>
                    <span className="text-on-surface-variant">Sent (WAT): </span>
                    <span className="font-mono text-on-surface">{data.sentAtWat}</span>
                  </div>
                </div>
                <div>
                  <span className="text-on-surface-variant">Subject: </span>
                  <span className="font-semibold text-on-surface">{data.subject}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <span className="text-on-surface-variant">MIME type: </span>
                    <span className="font-mono text-on-surface">{data.mimeType}</span>
                  </div>
                  <div>
                    <span className="text-on-surface-variant">Batch ID: </span>
                    <span className="font-mono text-on-surface">{data.batchId}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-on-surface">
                    {data.mimeType.startsWith("image/") ? "Uploaded screenshot" : "Email body"}
                  </h3>
                  {data.rawHtmlBody ? (
                    <div className="inline-flex rounded-[10px] border border-outline-variant overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setViewMode("text")}
                        className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          viewMode === "text"
                            ? "bg-primary text-on-primary"
                            : "bg-surface-container-lowest text-on-surface-variant"
                        }`}
                      >
                        Extracted text
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("html")}
                        className={`px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                          viewMode === "html"
                            ? "bg-primary text-on-primary"
                            : "bg-surface-container-lowest text-on-surface-variant"
                        }`}
                      >
                        {data.mimeType.startsWith("image/") ? "Image preview" : "Raw HTML"}
                      </button>
                    </div>
                  ) : null}
                </div>

                {viewMode === "html" &&
                data.mimeType.startsWith("image/") &&
                data.rawHtmlBody?.startsWith("data:image/") ? (
                  <div className="bg-surface-container-low border border-outline-variant rounded-[12px] p-4">
                    <img
                      src={data.rawHtmlBody}
                      alt={data.subject}
                      className="max-h-96 w-auto mx-auto rounded-[8px] border border-outline-variant"
                    />
                  </div>
                ) : (
                  <pre className="bg-surface-container-low border border-outline-variant rounded-[12px] p-4 text-xs font-mono text-on-surface whitespace-pre-wrap break-words overflow-x-auto">
                    {viewMode === "html" && data.rawHtmlBody ? data.rawHtmlBody : data.rawTextBody}
                  </pre>
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-on-surface-variant">Source email not found.</p>
          )}
        </div>
      </dialog>
    </div>
  );
}
