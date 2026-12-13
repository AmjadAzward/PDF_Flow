import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import App from "./App.jsx";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { queryClientInstance } from "@/lib/query-client";
import "./index.css";

const licensedHost = import.meta.env.PDF_FLOW_LICENSED_HOST;
const wrongHost = licensedHost && licensedHost !== window.location.hostname;

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {wrongHost ? (
      <main role="alert">This licensed build is configured for {licensedHost}. Check your deployment hostname.</main>
    ) : (
      <QueryClientProvider client={queryClientInstance}>
        <TooltipProvider>
          <App />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    )}
  </React.StrictMode>,
);
