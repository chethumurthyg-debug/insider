import { createContext, useContext, useEffect, useState } from 'react';

interface RouterState {
  route: string;
  navigate: (route: string) => void;
}

const RouterContext = createContext<RouterState>({ route: 'dashboard', navigate: () => {} });

function currentRoute(): string {
  const hash = window.location.hash.replace(/^#/, '');
  return hash || 'dashboard';
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState(currentRoute);

  useEffect(() => {
    const onHash = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = (to: string) => {
    window.location.hash = to;
  };

  return <RouterContext.Provider value={{ route, navigate }}>{children}</RouterContext.Provider>;
}

export function useNavigate() {
  return useContext(RouterContext);
}

export function useRouter() {
  return useContext(RouterContext);
}
