import React, { useEffect, useMemo, useState } from "react";
import {
  BusinessContext,
  type BusinessSummary,
  type BusinessContextType,
} from "@/hooks/use-business";
import { useMyBusinesses } from "@/api/queries/business";

const STORAGE_KEY = "selected_business_id";

export default function BusinessProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data, isLoading } = useMyBusinesses();

  const businesses: BusinessSummary[] = useMemo(
    () => (data ?? []).map((b) => ({ id: b.id, name: b.name })),
    [data]
  );

  const [selectedBusinessId, setSelectedBusinessIdState] = useState<
    number | null
  >(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setSelectedBusinessIdState(Number(saved));
    }
  }, []);

  useEffect(() => {
    if (!isLoading && businesses.length > 0 && selectedBusinessId == null) {
      setSelectedBusinessIdState(businesses[0].id);
      localStorage.setItem(STORAGE_KEY, String(businesses[0].id));
    }
  }, [isLoading, businesses, selectedBusinessId]);

  const setSelectedBusinessId = (id: number | null) => {
    setSelectedBusinessIdState(id);
    if (id == null) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, String(id));
  };

  const value: BusinessContextType = {
    businesses,
    selectedBusinessId,
    setSelectedBusinessId,
    loading: isLoading,
  };

  return (
    <BusinessContext.Provider value={value}>
      {children}
    </BusinessContext.Provider>
  );
}
