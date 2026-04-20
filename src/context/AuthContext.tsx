import React, { createContext, useContext, useState, useCallback } from "react";
import type { User, UserRole } from "@/types";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: Omit<User, "id" | "createdAt" | "role"> & { password: string; role?: UserRole }) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

const DEMO_USERS: (User & { password: string })[] = [
  {
    id: "s1",
    email: "student@demo.com",
    fullName: "Arun Kumar",
    role: "student",
    registerId: "21CS101",
    collegeName: "Anna University",
    department: "Computer Science",
    yearOfStudy: 3,
    section: "A",
    password: "demo1234",
    createdAt: new Date().toISOString(),
  },
  {
    id: "a1",
    email: "admin@demo.com",
    fullName: "Dr. Priya Sharma",
    role: "admin",
    password: "admin1234",
    createdAt: new Date().toISOString(),
  },
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("mcq_user");
    return saved ? JSON.parse(saved) : null;
  });

  const login = useCallback(async (email: string, password: string) => {
    const found = DEMO_USERS.find((u) => u.email === email && u.password === password);
    if (found) {
      const { password: _, ...userData } = found;
      setUser(userData);
      localStorage.setItem("mcq_user", JSON.stringify(userData));
      return true;
    }
    // Check registered users
    const registered = JSON.parse(localStorage.getItem("mcq_registered") || "[]");
    const regUser = registered.find((u: any) => u.email === email && u.password === password);
    if (regUser) {
      const { password: _, ...userData } = regUser;
      setUser(userData);
      localStorage.setItem("mcq_user", JSON.stringify(userData));
      return true;
    }
    return false;
  }, []);

  const register = useCallback(async (data: Omit<User, "id" | "createdAt" | "role"> & { password: string; role?: UserRole }) => {
    const newUser: User = {
      id: crypto.randomUUID(),
      email: data.email,
      fullName: data.fullName,
      role: data.role || "student",
      registerId: data.registerId,
      collegeName: data.collegeName,
      department: data.department,
      yearOfStudy: data.yearOfStudy,
      section: data.section,
      phone: data.phone,
      createdAt: new Date().toISOString(),
    };
    const registered = JSON.parse(localStorage.getItem("mcq_registered") || "[]");
    registered.push({ ...newUser, password: data.password });
    localStorage.setItem("mcq_registered", JSON.stringify(registered));
    setUser(newUser);
    localStorage.setItem("mcq_user", JSON.stringify(newUser));
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem("mcq_user");
  }, []);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
