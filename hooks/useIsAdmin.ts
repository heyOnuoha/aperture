"use client";

import { useQuery } from "@tanstack/react-query";
import { useUser } from "./useUser";
import { adminService } from "@/services/admin.service";

/** Whether the signed-in user is an admin (drives the Admin link + page guard). */
export function useIsAdmin() {
  const { user } = useUser();
  return useQuery({
    queryKey: ["is-admin"],
    queryFn: () => adminService.isAdmin(),
    enabled: !!user,
  });
}
