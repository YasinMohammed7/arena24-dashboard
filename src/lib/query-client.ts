import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Reduce re-fetching on window focus (only for active/recent data)
            refetchOnWindowFocus: false,

            // Keep data fresh for 5 minutes before considering it stale
            staleTime: 5 * 60 * 1000, // 5 minutes

            // Keep unused data in cache for 10 minutes
            gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)

            // Retry failed requests up to 2 times
            retry: 2,

            // Show loading state only for slow requests (better UX)
            refetchOnMount: 'always',
        },
    },
});
