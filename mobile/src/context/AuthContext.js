import React, { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

const seedUser = {
  id: 1,
  name: 'Demo Student',
  role: 'student',
  collegeId: 1
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(seedUser);

  const value = useMemo(
    () => ({
      user,
      signIn: setUser,
      signOut: () => setUser(null)
    }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

