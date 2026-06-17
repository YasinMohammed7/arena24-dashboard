import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useBusinesses } from '@/api/queries/locations';
import { useAuth } from './auth-context';

export type BusinessSummary = { id: number; name: string };

type BusinessContextType = {
  businesses: BusinessSummary[];
  selectedBusinessId: number | null;
  setSelectedBusinessId: (id: number | null) => void;
  loading: boolean;
};

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

export function useBusiness() {
  const ctx = useContext(BusinessContext);
  if (!ctx) throw new Error('useBusiness must be used within BusinessProvider');
  return ctx;
}

const STORAGE_KEY = 'selected_business_id';

export default function BusinessProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const { data, isLoading } = useBusinesses({
    enabled: isAuthenticated, // Only run query when authenticated
  });
  
  const businesses: BusinessSummary[] = useMemo(
    () => (Array.isArray(data) ? data.map(b => ({ id: b.id, name: b.name })) : []),
    [data]
  );

  const [selectedBusinessId, setSelectedBusinessIdState] = useState<number | null>(null);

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

  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
} 