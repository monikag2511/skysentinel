import { createContext, useContext } from "react";
import type { ReactNode } from "react";

type SessionContextValue = {
  role: "viewer" | "operator";
  soundEnabled: boolean;
  onToggleSound: () => void;
};

const SessionContext = createContext<SessionContextValue>({
  role: "viewer",
  soundEnabled: true,
  onToggleSound: () => {},
});

export function SessionProvider({
  value,
  children,
}: {
  value: SessionContextValue;
  children: ReactNode;
}) {
  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
