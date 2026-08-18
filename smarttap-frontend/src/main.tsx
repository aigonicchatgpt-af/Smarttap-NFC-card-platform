import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import App from "./App";
import { queryClient } from "./config/queryClient";
import "./styles/globals.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <App />

        <Toaster
          position="top-right"
          gutter={12}
          toastOptions={{
            duration: 3500,

            style: {
              padding: "14px 16px",
              color: "#0E0B2F",
              background: "#FFFFFF",
              border: "1px solid #E8E5F0",
              borderRadius: "16px",
              boxShadow: "0 14px 40px rgba(108, 59, 255, 0.13)",
              fontFamily: "Inter, sans-serif",
              fontWeight: 600,
            },

            success: {
              iconTheme: {
                primary: "#22C55E",
                secondary: "#FFFFFF",
              },
            },

            error: {
              iconTheme: {
                primary: "#EF4444",
                secondary: "#FFFFFF",
              },
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);