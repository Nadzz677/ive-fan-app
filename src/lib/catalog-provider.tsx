import type { ReactNode } from "react";
import { CatalogContext, useCatalogValue } from "./catalog";

export function CatalogProvider({ children }: { children: ReactNode }) {
  const value = useCatalogValue();
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}
