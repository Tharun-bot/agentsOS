import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { setAuthTokenGetter } from "@workspace/api-client-react";

interface AuthContextType {
  token: string | null;
  user: any | null;
  login: (token: string, user: any) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setTokenState] = useState<string | null>(() => {
    return localStorage.getItem("kg_rag_token");
  });
  const [user, setUserState] = useState<any | null>(() => {
    const saved = localStorage.getItem("kg_rag_user");
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    setAuthTokenGetter(() => token);
  }, [token]);

  const login = (newToken: string, newUser: any) => {
    setTokenState(newToken);
    setUserState(newUser);
    localStorage.setItem("kg_rag_token", newToken);
    localStorage.setItem("kg_rag_user", JSON.stringify(newUser));
  };

  const logout = () => {
    setTokenState(null);
    setUserState(null);
    localStorage.removeItem("kg_rag_token");
    localStorage.removeItem("kg_rag_user");
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        login,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
