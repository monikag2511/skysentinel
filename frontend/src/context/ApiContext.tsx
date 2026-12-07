import { createContext, useContext } from "react";
import type { ReactNode } from "react";
import { request } from "../lib/api";

type ApiContextValue = {
  requestApi: typeof request;
  refresh: () => Promise<void>;
};

const ApiContext = createContext<ApiContextValue>({
  requestApi: request,
  refresh: async () => {},
});

export function ApiProvider({
  value,
  children,
}: {
  value: ApiContextValue;
  children: ReactNode;
}) {
  return <ApiContext.Provider value={value}>{children}</ApiContext.Provider>;
}

export function useApi() {
  return useContext(ApiContext);
}
