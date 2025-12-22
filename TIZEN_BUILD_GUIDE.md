# Tizen TV Build & Debug Guide

## Building for Tizen TV

### 1. Build the project
```bash
npm run build
```

The build output will be in the `dist/` folder.

### 2. Prepare for Tizen Studio

Copy these files to your Tizen project:
- All files from `dist/` folder
- `public/config.xml` → root of Tizen project

Your Tizen project structure should look like:
```
YourTizenProject/
├── config.xml          (from public/config.xml)
├── index.html          (from dist/)
├── assets/
│   ├── index.js        (from dist/assets/)
│   ├── index.css       (from dist/assets/)
│   └── ...
└── favicon.ico
```

### 3. Update config.xml

Edit `config.xml` and update:
- `id` - Your unique app ID (e.g., `http://yourdomain/yourapp`)
- `tizen:application id` - Must be unique (format: `XXXXXXXXXX.AppName`)
- `name` - Your app display name

### 4. Required Tizen Privileges

The config.xml includes these privileges:
- `http://tizen.org/privilege/internet` - For API calls
- `http://tizen.org/privilege/tv.inputdevice` - For remote control keys
- `http://tizen.org/privilege/application.launch` - For app control

## Debugging Black Screen Issues

### Common Causes

1. **JavaScript Errors** - Check Tizen Studio console for errors
2. **CSP (Content Security Policy)** - Already configured in index.html
3. **ES Module Issues** - Legacy plugin handles this
4. **Network Issues** - Check if API URLs are accessible

### Debug Steps

1. **Enable Tizen Console Logging**
   - In Tizen Studio: Right-click project → Debug As → Tizen Web Application
   - View console in "Console" tab

2. **Check if app loads**
   - Look for `[TizenApp] Starting application...` in console
   - If not seen, JavaScript failed to load

3. **Check network**
   - Open Chrome DevTools remotely: `http://<TV_IP>:9998`
   - Go to Network tab

### Remote Debugging

1. On TV, enable Developer Mode:
   - Settings → General → System Manager → Developer Mode → Enable

2. Connect via Chrome:
   ```
   chrome://inspect
   ```
   Or navigate to: `http://<TV_IP>:9998`

### Tizen Simulator vs Real TV

The simulator may behave differently. Test on a real TV when possible:
- Simulator uses different WebKit version
- Network restrictions may differ
- Performance is different

## Tizen TV WebKit Limitations

- Uses WebKit based on Chrome 47-56 (depending on TV year)
- Some modern CSS features may not work
- ES6+ features require polyfills (handled by legacy plugin)

## Quick Fixes

### If still black screen:

1. **Check dist/index.html** - Ensure script tags point to correct paths
2. **Verify assets exist** - All JS/CSS files must be in dist/assets/
3. **Try without lazy loading** - Comment out lazy imports in App.tsx for testing
4. **Reduce app complexity** - Test with minimal App.tsx first

### Minimal Test App

Replace `src/App.tsx` temporarily:
```tsx
const App = () => (
  <div style={{ 
    width: '100vw', 
    height: '100vh', 
    background: 'blue', 
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '48px'
  }}>
    Tizen Test - If you see this, React works!
  </div>
);
export default App;
```

If this works, the issue is in your app code, not the build setup.
