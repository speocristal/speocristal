"use client";

import { createContext, useContext, type ReactNode } from "react";

export type AdminContentCounts = {
  noutati: number;
  pesteri: number;
  istorie: number;
};

const AdminCountsContext = createContext<AdminContentCounts | null>(null);

export function AdminCountsProvider({
  counts,
  children,
}: {
  counts: AdminContentCounts;
  children: ReactNode;
}) {
  return (
    <AdminCountsContext.Provider value={counts}>{children}</AdminCountsContext.Provider>
  );
}

export function useAdminContentCounts() {
  return useContext(AdminCountsContext);
}
