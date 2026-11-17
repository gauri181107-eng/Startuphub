"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { initialStartups } from "@/data/startups";
import { initialInvestors } from "@/data/investors";

const AppContext = createContext(undefined);

const STORAGE_KEYS = {
  favorites: "startuphub:favorites",
  user: "startuphub:user"
};

function readStoredValue(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [startups] = useState(initialStartups);
  const [investors] = useState(initialInvestors);
  const [favorites, setFavorites] = useState([]);
  const [user, setUser] = useState(null);
  const [hasLoadedStorage, setHasLoadedStorage] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState("All");
  const [selectedBatch, setSelectedBatch] = useState("All");
  const [sortBy, setSortBy] = useState("funding-desc");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const storedFavorites = readStoredValue(STORAGE_KEYS.favorites, []);
      setFavorites(Array.isArray(storedFavorites) ? storedFavorites : []);
      setUser(readStoredValue(STORAGE_KEYS.user, null));
      setHasLoadedStorage(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hasLoadedStorage) return;
    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }, [favorites, hasLoadedStorage]);

  useEffect(() => {
    if (!hasLoadedStorage) return;
    if (user) {
      window.localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } else {
      window.localStorage.removeItem(STORAGE_KEYS.user);
    }
  }, [hasLoadedStorage, user]);

  const value = useMemo(
    () => ({
      startups,
      investors,
      favorites,
      searchQuery,
      selectedIndustry,
      selectedBatch,
      sortBy,
      user,
      setSearchQuery,
      setSelectedIndustry,
      setSelectedBatch,
      setSortBy,
      toggleFavorite: (startupId) => {
        setFavorites((currentFavorites) =>
          currentFavorites.includes(startupId)
            ? currentFavorites.filter((id) => id !== startupId)
            : [...currentFavorites, startupId]
        );
      },
      isFavorite: (startupId) => favorites.includes(startupId),
      login: (nextUser) => setUser(nextUser),
      logout: () => setUser(null)
    }),
    [
      favorites,
      investors,
      searchQuery,
      selectedBatch,
      selectedIndustry,
      sortBy,
      startups,
      user
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useApp must be used within an AppProvider.");
  }

  return context;
}
