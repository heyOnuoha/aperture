"use client";

import { useQuery } from "@tanstack/react-query";
import { useUser } from "./useUser";
import { creditService } from "@/services/credit.service";

/** The signed-in user's current AI credit balance (null when signed out). */
export function useCredits() {
  const { user } = useUser();
  return useQuery({
    queryKey: ["credits"],
    queryFn: () => creditService.get(),
    enabled: !!user,
  });
}
