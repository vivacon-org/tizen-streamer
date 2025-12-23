# Tizen TV Build Guide

## Quick Build

```bash
npm run build
```

This produces a **single bundle** in `dist/`:
- `index.html` - Entry point
- `app.js` - All JavaScript (single file)  
- `app.css` - All styles (single file)

## Deploy to Tizen TV

1. **Copy files to Tizen project:**
   ```
   dist/
   ├── index.html
   ├── app.js
   ├── app.css
   └── assets/
   ```

2. **Copy config.xml:**
   ```bash
   cp public/config.xml dist/config.xml
   ```

3. **In Tizen Studio:**
   - File → Import → Tizen → Tizen Web Project
   - Select the `dist` folder
   - Right-click → Run As → Tizen Web Application

## Tizen 2021 Compatibility

This build is optimized for Tizen 2021 (WebKit-based):
- ES2015 target (no modern JS features)
- Single bundle (no code splitting)
- System fonts (no external CDN)
- Minimal CSS animations
- No blur/backdrop-filter effects
- GPU-accelerated transforms only

## Debugging

1. **Tizen Studio:**
   - Run As → Debug Web Application
   - Check Console for errors

2. **Remote Debug:**
   - Enable Developer Mode on TV
   - Connect via IP: `http://<TV_IP>:9222`

## Common Issues

| Issue | Solution |
|-------|----------|
| Black screen | Check console for JS errors |
| Slow performance | Disable animations in Settings |
| Remote not working | Check key registration |
| Video not playing | Verify HLS support |

## Bundle Size Tips

- Target: < 500KB JS, < 50KB CSS
- Remove unused components
- Use system fonts
- Inline critical CSS

## Minimal Test App

If black screen, replace `src/App.tsx` temporarily:

```tsx
const App = () => (
  <div style={{ 
    width: '100vw', 
    height: '100vh', 
    background: '#1a1a2e', 
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '48px'
  }}>
    Tizen Test OK
  </div>
);
export default App;
```

If this works, the issue is in app code, not build setup.
