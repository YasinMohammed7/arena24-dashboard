import { createContext, useContext } from "react";

export type BusinessSummary = { id: number; name: string };

interface BusinessContextType {
  businesses: BusinessSummary[];
  selectedBusinessId: number | null;
  setSelectedBusinessId: (id: number | null) => void;
  loading: boolean;
}

export const BusinessContext = createContext<BusinessContextType | undefined>(
  undefined
);

export function useBusiness() {
  const ctx = useContext(BusinessContext);
  if (!ctx) throw new Error("useBusiness must be used within BusinessProvider");
  return ctx;
}

export type { BusinessContextType };
