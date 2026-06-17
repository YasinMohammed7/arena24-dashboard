import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import WebRouter from './router/router';
import { queryClient } from './lib/query-client';

function App() {
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <WebRouter />
    </QueryClientProvider>
  );
}

export default App;
