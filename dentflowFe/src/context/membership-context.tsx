"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { authApi } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { Clinic, ClinicRole, User } from "@/types";

type MembershipValue = {
  user: User | null;
  clinic: Clinic | null;
  role: ClinicRole | null;
  clinicId: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  memberships: ReturnType<typeof useMembershipState>["memberships"];
  setClinicId: (id: string) => Promise<void>;
  refetchMe: () => void;
};

const MembershipContext = createContext<MembershipValue | null>(null);

function useMembershipState() {
  const queryClient = useQueryClient();
  const [activeClinicId, setActiveClinicId] = useState<string | null>(() =>
    typeof window !== "undefined"
      ? window.localStorage.getItem("df_active_clinic")
      : null,
  );

  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: () => authApi.me(),
    retry: false,
  });

  const memberships = meQuery.data?.memberships ?? [];
  const clinicId =
    activeClinicId &&
    memberships.some((m) => m.clinic_id === activeClinicId)
      ? activeClinicId
      : memberships[0]?.clinic_id ?? null;

  const active = memberships.find((m) => m.clinic_id === clinicId);

  const setClinicId = useCallback(
    async (id: string) => {
      await authApi.setClinic(id);
      setActiveClinicId(id);
      window.localStorage.setItem("df_active_clinic", id);
      await queryClient.invalidateQueries();
    },
    [queryClient],
  );

  return {
    user: meQuery.data?.user ?? null,
    clinic: active?.clinic ?? null,
    role: active?.role ?? null,
    clinicId,
    isLoading: meQuery.isLoading,
    isAuthenticated: Boolean(meQuery.data),
    memberships,
    setClinicId,
    refetchMe: meQuery.refetch,
  };
}

export function MembershipProvider({ children }: { children: ReactNode }) {
  const state = useMembershipState();
  const value = useMemo(() => state, [state]);
  return (
    <MembershipContext.Provider value={value}>
      {children}
    </MembershipContext.Provider>
  );
}

export function useCurrentMembership() {
  const ctx = useContext(MembershipContext);
  if (!ctx) {
    throw new Error("useCurrentMembership must be used within MembershipProvider");
  }
  return {
    user: ctx.user,
    clinic: ctx.clinic,
    role: ctx.role,
    clinicId: ctx.clinicId,
    isLoading: ctx.isLoading,
    isAuthenticated: ctx.isAuthenticated,
    memberships: ctx.memberships,
    setClinicId: ctx.setClinicId,
    refetchMe: ctx.refetchMe,
  };
}