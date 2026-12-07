import { createContext, useContext, useState, type ReactNode } from "react";
import { loginUser, type AuthUser } from "../services/auth.service";

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getSavedUser(): AuthUser | null {
  try {
    const savedUser = localStorage.getItem("medicare_user");
    return savedUser ? (JSON.parse(savedUser) as AuthUser) : null;
  } catch {
    localStorage.removeItem("medicare_user");
    return null;
  }
}

function getSavedToken(): string | null {
  return localStorage.getItem("medicare_token");
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(getSavedUser);
  const [token, setToken] = useState<string | null>(getSavedToken);
  const [isLoading] = useState(false);

  async function login(email: string, password: string) {
    const response = await loginUser(email, password);

    const { user: loggedInUser, token: jwtToken } = response.data;

    localStorage.setItem("medicare_token", jwtToken);
    localStorage.setItem("medicare_user", JSON.stringify(loggedInUser));

    setUser(loggedInUser);
    setToken(jwtToken);

    return loggedInUser;
  }

  function logout() {
    localStorage.removeItem("medicare_token");
    localStorage.removeItem("medicare_user");

    setUser(null);
    setToken(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
