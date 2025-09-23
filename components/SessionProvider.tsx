'use client';

import { useDjangoSession } from '@/lib/djangoSession';
import { createContext, ReactNode, useContext } from 'react';

// Create Django session context
const DjangoSessionContext = createContext<ReturnType<
  typeof useDjangoSession
> | null>(null);

export function useDjangoSessionContext() {
  const context = useContext(DjangoSessionContext);
  if (!context) {
    throw new Error(
      'useDjangoSessionContext must be used within DjangoSessionProvider'
    );
  }
  return context;
}

export default function AuthSessionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const djangoSession = useDjangoSession();

  return (
    <DjangoSessionContext.Provider value={djangoSession}>
      {children}
    </DjangoSessionContext.Provider>
  );
}
