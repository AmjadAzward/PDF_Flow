import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import App from "./App.jsx";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { queryClientInstance } from "@/lib/query-client";
import DeploymentGate from "./components/DeploymentGate";
import "./index.css";

try {
  const savedTheme = window.localStorage.getItem('pdf-flow-theme');
  document.documentElement.classList.toggle('dark', savedTheme !== 'light');
} catch {
  document.documentElement.classList.add('dark');
}

const offlineHost = import.meta.env.PDF_FLOW_OFFLINE_HOST;
const certificate = import.meta.env.PDF_FLOW_CERTIFICATE;
const workspace = (
  <QueryClientProvider client={queryClientInstance}>
    <TooltipProvider>
      <App />
      <Toaster />
    </TooltipProvider>
  </QueryClientProvider>
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {offlineHost && offlineHost !== window.location.hostname ? (
      <main role="alert">This build is registered to {offlineHost}.</main>
    ) : certificate ? (
      <DeploymentGate certificate={certificate}>{workspace}</DeploymentGate>
    ) : workspace}
  </React.StrictMode>,
);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}
