import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import "./i18n";

// Detect Tizen
const isTizen = typeof window !== 'undefined' && 'tizen' in window;

// Tizen TV key registration
const registerTizenKeys = () => {
  if (!isTizen) return;
  
  try {
    const tizen = (window as any).tizen;
    if (tizen?.tvinputdevice) {
      const keys = ['MediaPlay', 'MediaPause', 'MediaPlayPause', 'MediaStop', 'MediaRewind', 'MediaFastForward'];
      keys.forEach(key => {
        try { tizen.tvinputdevice.registerKey(key); } catch {}
      });
    }
  } catch {}
};

// Mount React app
const mount = () => {
  const root = document.getElementById("root");
  if (!root) return;
  
  registerTizenKeys();
  
  try {
    createRoot(root).render(<App />);
  } catch (e) {
    // Fallback error display for Tizen debugging
    root.innerHTML = `<div style="padding:48px;color:#fff;font-size:24px">
      <h1>Error</h1>
      <pre style="margin-top:16px;font-size:14px;color:#888">${e}</pre>
    </div>`;
  }
};

// Ensure DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mount);
} else {
  mount();
}
