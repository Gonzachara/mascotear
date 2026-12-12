import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { TabType } from "@/types";

interface AppContextType {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
  notifications: number;
  clearNotifications: () => void;
  increaseNotifications: () => void;
  language: string;
  setLanguage: (lang: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [activeTab, setActiveTab] = useState<TabType>("play");
  const [notifications, setNotifications] = useState(3);
  const [language, setLanguage] = useState("es");

  const clearNotifications = () => {
    setNotifications(0);
  };

  const increaseNotifications = () => {
    setNotifications(prev => prev + 1);
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        notifications,
        clearNotifications,
        increaseNotifications,
        language,
        setLanguage
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
