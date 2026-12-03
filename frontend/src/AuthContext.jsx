import { createContext, useContext, useMemo, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() =>
    localStorage.getItem("student_portal_token")
  );

  const value = useMemo(
    () => ({
      token,
      login: (newToken) => {
        localStorage.setItem("student_portal_token", newToken);
        setToken(newToken);
      },
      logout: () => {
        localStorage.removeItem("student_portal_token");
        setToken(null);
      },
    }),
    [token]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider.");
  return context;
}
