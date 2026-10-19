import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { loadState, saveState } from "../lib/storage";
import type { State } from "../../shared/traffic/types";
export function useWorkspace() {
  return useQuery({
    queryKey: ["workspace"],
    queryFn: loadState,
    staleTime: Infinity,
    retry: false,
  });
}
export function useSaveWorkspace() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: async (state: State) => {
      await saveState(state);
      return state;
    },
    onSuccess: (state) => cache.setQueryData(["workspace"], state),
  });
}
