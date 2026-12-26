"use client";

import { toUserFriendlyError } from "@/utils/error";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";
import { useToast } from "./toast-provider";

export function QueryProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();

  const [queryClient] = useState(
    () =>
      new QueryClient({
        queryCache: new QueryCache({
          onError: (error) => {
            showToast("error", toUserFriendlyError(error));
          },
        }),
        mutationCache: new MutationCache({
          onError: (error) => {
            showToast("error", toUserFriendlyError(error));
          },
        }),
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
