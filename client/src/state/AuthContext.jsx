import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getUser, getToken, saveAuth, logout } from "./authStorage";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getUser());
  const [token, setToken] = useState(getToken());
  const [ready, setReady] = useState(false);
  console.log(user,"$$$$")
  console.log(token,"$$$$")

  useEffect(() => {
    // Optional light validation: check token exp if present
    const t = getToken();
    if (t) {
      try {
        const decoded = jwtDecode(t);
        if (decoded?.exp && decoded.exp * 1000 < Date.now()) {
          // handleLogout();
        }
      } catch {}
    }
    setReady(true);
  }, []);

  function handleLogin(nextToken, nextUser) {
    saveAuth(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
  }

  // function handleLogout() {
  //   debugger
  //   logout();
  //   setToken(null);
  //   setUser(null);
  // }

  const value = useMemo(() => ({ user, token, ready, handleLogin }), [user, token, ready]);
  console.log(value,"%%%%")
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
