import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./i18n";

// Tizen TV debugging - log when app starts
console.log('[TizenApp] Starting application...');
console.log('[TizenApp] User Agent:', navigator.userAgent);
console.log('[TizenApp] Tizen available:', typeof (window as any).tizen !== 'undefined');

// Handle Tizen visibility change (app goes to background)
document.addEventListener('visibilitychange', () => {
  console.log('[TizenApp] Visibility changed:', document.visibilityState);
});

// Ensure DOM is ready before mounting
const mount = () => {
  const rootElement = document.getElementById("root");
  if (!rootElement) {
    console.error('[TizenApp] Root element not found!');
    return;
  }
  
  console.log('[TizenApp] Mounting React app...');
  try {
    createRoot(rootElement).render(<App />);
    console.log('[TizenApp] React app mounted successfully');
  } catch (error) {
    console.error('[TizenApp] Failed to mount React app:', error);
  }
};

// Wait for DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}
