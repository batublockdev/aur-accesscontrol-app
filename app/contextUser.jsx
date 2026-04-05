import { createContext, useContext, useState } from 'react';

// 1️⃣ Create the context
const AppContext = createContext();

// 2️⃣ Provide it globally
export const AppProvider = ({ children }) => {
    const [keypair, setKeypair] = useState(null);
        const [pubkey, setpubkey] = useState(null);

    const [invitado, setinvitado] = useState(false);
    const [onboardingDone, setOnboardingDone] = useState(false);


    return (
        <AppContext.Provider value={{pubkey, setpubkey, keypair, setKeypair, invitado, setinvitado, onboardingDone, setOnboardingDone }}>
            {children}
        </AppContext.Provider>
    );
};

// 3️⃣ Hook for easy access
export const useApp = () => useContext(AppContext);
