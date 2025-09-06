import React, { createContext, useContext, useState } from "react";
import useLocalStorage from "../hooks/useLocalStorage";

const AuthCtx = createContext();
export const useAuth = () => useContext(AuthCtx);

// NOTE: This demo stores password as base64 in localStorage (NOT secure).
function hashDemo(password) {
  try { return btoa(password); } catch { return password; }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useLocalStorage("pg.user", null);
  const [users, setUsers] = useLocalStorage("pg.users", {}); // {username:passHash}

  const signUp = (username, password) => {
    if (!username || !password) throw new Error("Missing");
    if (users[username]) throw new Error("User exists");
    const h = hashDemo(password);
    const next = { ...users, [username]: h };
    setUsers(next);
    setUser({ username });
    return { username };
  };

  const signIn = (username, password) => {
    if (!username || !password) throw new Error("Missing");
    const h = hashDemo(password);
    if (users[username] !== h) throw new Error("Invalid credentials");
    setUser({ username });
    return { username };
  };

  const signOut = () => setUser(null);

  return (
    <AuthCtx.Provider value={{ user, signIn, signUp, signOut }}>
      {children}
    </AuthCtx.Provider>
  );
}
