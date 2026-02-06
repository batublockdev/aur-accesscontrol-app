import { createContext, useContext, useState } from 'react';

// 1️⃣ Create the context
const AppContext = createContext();

// 2️⃣ Provide it globally
export const AppProvider = ({ children }) => {
    const [keypair, setKeypair] = useState(null);

    return (
        <AppContext.Provider value={{ keypair, setKeypair }}>
            {children}
        </AppContext.Provider>
    );
};

// 3️⃣ Hook for easy access
export const useApp = () => useContext(AppContext);
