import { useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import WebRouter from "./router/router";
import { queryClient } from "./lib/query-client";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

function App() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WebRouter />
      </TooltipProvider>
      <Toaster />
    </QueryClientProvider>
  );
}

export default App;
