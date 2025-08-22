import React, { createContext, useContext, useState, useCallback } from "react";

const ToastContext = createContext(null);
export  function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg) => {
    const id = crypto.randomUUID();
    setToasts((t) => [...t, { id, msg }]);
    setTimeout(() => setToasts((t) => t.filter(x => x.id !== id)), 3200);
  }, []);
  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed top-4 right-4 space-y-2 z-50">
        {toasts.map(t => (
          <div key={t.id} className="bg-card border rounded-xl px-4 py-3 shadow-soft text-sm">
            {t.msg}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
export function useToast(){ return useContext(ToastContext); }
