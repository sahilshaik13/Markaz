import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SWRConfig } from 'swr';
import { AuthProvider } from '@/contexts/AuthContext';
import { LangProvider } from '@/contexts/LangContext';
import { ViewportProvider } from '@/contexts/ViewportContext';
import { MotionProvider } from '@/components/shared/MotionProvider';
import '@/index.css';
import App from '@/App';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const swrConfig = {
  revalidateOnFocus: false,
  revalidateOnReconnect: true,
  dedupingInterval: 5_000,
  errorRetryCount: 2,
  shouldRetryOnError: (err) => err?.response?.status !== 401,
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <SWRConfig value={swrConfig}>
        <LangProvider>
          <AuthProvider>
            <ViewportProvider>
              <MotionProvider>
                <App />
              </MotionProvider>
            </ViewportProvider>
          </AuthProvider>
        </LangProvider>
      </SWRConfig>
    </QueryClientProvider>
  </React.StrictMode>,
);
