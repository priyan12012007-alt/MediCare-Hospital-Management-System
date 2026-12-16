import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'medicare_demo_patient';

const DemoUserContext = createContext(null);

export const DemoUserProvider = ({ children }) => {
  const [demoPatient, setDemoPatient] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const saveDemoPatient = (patient) => {
    setDemoPatient(patient);
    if (patient) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(patient));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  };

  const clearDemoPatient = () => {
    setDemoPatient(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <DemoUserContext.Provider
      value={{ demoPatient, setDemoPatient: saveDemoPatient, clearDemoPatient }}
    >
      {children}
    </DemoUserContext.Provider>
  );
};

export const useDemoUser = () => {
  const ctx = useContext(DemoUserContext);
  if (!ctx) {
    throw new Error('useDemoUser must be used within DemoUserProvider');
  }
  return ctx;
};
