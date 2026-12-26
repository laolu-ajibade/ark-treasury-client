"use client";

import { CACHE_STALE_MS } from "@/constants";
import { toUserFriendlyError } from "@/utils/error";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { emitGlobalToast } from "./toast-provider";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => {
            emitGlobalToast("error", toUserFriendlyError(error));
          },
        }),
        mutationCache: new MutationCache({
          onError: (error) => {
            emitGlobalToast("error", toUserFriendlyError(error));
          },
        }),
        defaultOptions: {
          queries: {
            staleTime: CACHE_STALE_MS.DEFAULT,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
