import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppProvider } from "./utils/app-context.tsx";
import { ToastContainer } from "react-toastify";
const queryClient = new QueryClient();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProvider>
      <QueryClientProvider client={queryClient}>
        <ToastContainer/>
        <App />
      </QueryClientProvider>
    </AppProvider>
  </StrictMode>,
);
