import type { PropsWithChildren } from "react";
import { usePermissions } from "@/hooks/use-permissions";

type CanProps = PropsWithChildren<{
  any?: string[];
  all?: string[];
  loadingFallback?: React.ReactNode;
}>;

export default function Can({ any, all, loadingFallback = null, children }: CanProps) {
  const { loading, has } = usePermissions();
  if (loading) return <>{loadingFallback}</>;

  const anyOk = !any || any.some((p) => has(p));
  const allOk = !all || all.every((p) => has(p));

  if (anyOk && allOk) return <>{children}</>;
  return null;
} 