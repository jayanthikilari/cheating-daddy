import React, { useEffect, useRef, useImperativeHandle, forwardRef, useState } from "react";


const MainView = forwardRef(({ onStart = () => {}, onAPIKeyHelp = () => {}, onLayoutModeChange = () => {}, isInitializing = false }, ref) => {
  const [showApiKeyError, setShowApiKeyError] = useState(false);
  const boundKeydownHandlerRef = useRef();

  // Expose triggerApiKeyError to parent via ref
  useImperativeHandle(ref, () => ({
    triggerApiKeyError: () => {
      setShowApiKeyError(true);
      setTimeout(() => setShowApiKeyError(false), 1000);
    },
  }));

  useEffect(() => {
    // Listen to ipc 'session-initializing' messages if available
    let ipcRenderer;
    try {
      if (window.require) {
        ipcRenderer = window.require("electron").ipcRenderer;
        ipcRenderer.on("session-initializing", (event, val) => {
          // parent may pass isInitializing as prop; we keep support but do nothing here
          // Optionally we could update internal state if needed.
        });
      }
    } catch (e) {
      // electron not available (dev in browser) — ignore
    }

    // Keydown handler for Ctrl/Cmd + Enter
    boundKeydownHandlerRef.current = (e) => {
      const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;
      const isStartShortcut = isMac ? e.metaKey && e.key === "Enter" : e.ctrlKey && e.key === "Enter";
      if (isStartShortcut) {
        e.preventDefault();
        handleStartClick();
      }
    };
    document.addEventListener("keydown", boundKeydownHandlerRef.current);

    // loadLayoutMode on mount
    loadLayoutMode();

    // call resizeLayout if available globally (keeps parity with original)
    if (typeof window.resizeLayout === "function") {
      window.resizeLayout();
    }

    return () => {
      if (ipcRenderer && ipcRenderer.removeAllListeners) {
        try {
          ipcRenderer.removeAllListeners("session-initializing");
        } catch (err) {}
      }
      document.removeEventListener("keydown", boundKeydownHandlerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleInput(e) {
    localStorage.setItem("apiKey", e.target.value);
    if (showApiKeyError) setShowApiKeyError(false);
  }

  function handleStartClick() {
    if (isInitializing) return;
    onStart();
  }

  function handleAPIKeyHelpClick() {
    onAPIKeyHelp();
  }

  function handleResetOnboarding() {
    localStorage.removeItem("onboardingCompleted");
    window.location.reload();
  }

  function loadLayoutMode() {
    const savedLayoutMode = localStorage.getItem("layoutMode");
    if (savedLayoutMode && savedLayoutMode !== "normal") {
      onLayoutModeChange(savedLayoutMode);
    }
  }

  function getStartButtonText() {
  const isMac = navigator.platform.toUpperCase().indexOf("MAC") >= 0;

  const cmdIcon = (
    <svg width="14px" height="14px" viewBox="0 0 24 24" strokeWidth="2" fill="none">
      <path d="M9 6V18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
      <path d="M15 6V18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
      <path d="M9 6C9 4.34315 7.65685 3 6 3C4.34315 3 3 4.34315 3 6C3 7.65685 4.34315 9 6 9H18C19.6569 9 21 7.65685 21 6C21 4.34315 19.6569 3 18 3C16.3431 3 15 4.34315 15 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
      <path d="M9 18C9 19.6569 7.65685 21 6 21C4.34315 21 3 19.6569 3 18C3 16.3431 4.34315 15 6 15H18C19.6569 15 21 16.3431 21 18C21 19.6569 19.6569 21 18 21C16.3431 21 15 19.6569 15 18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
    </svg>
  );

  const enterIcon = (
    <svg width="14px" height="14px" strokeWidth="2" viewBox="0 0 24 24" fill="none">
      <path d="M10.25 19.25L6.75 15.75L10.25 12.25" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
      <path d="M6.75 15.75H12.75C14.9591 15.75 16.75 13.9591 16.75 11.75V4.75" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
    </svg>
  );

  return (
    <>
      Start Session{" "}
      <span className="shortcut-icons">
        {isMac ? cmdIcon : "Ctrl"}{enterIcon}
      </span>
    </>
  );
}


  // Render with inline CSS
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column", width: "100%", maxWidth: 500 }}>
      <style>{`
        *{ font-family: 'Inter', sans-serif; cursor: default; user-select: none; }
        .welcome { font-size: 24px; margin-bottom: 8px; font-weight: 600; margin-top: auto; }
        .input-group { display:flex; gap:12px; margin-bottom:20px; }
        .input-group input { flex:1; }
        input { background: var(--input-background); color: var(--text-color); border: 1px solid var(--button-border); padding: 10px 14px; width:100%; border-radius:8px; font-size:14px; transition: border-color .2s ease; }
        input:focus { outline: none; border-color: var(--focus-border-color); box-shadow: 0 0 0 3px var(--focus-box-shadow); background: var(--input-focus-background); }
        input::placeholder { color: var(--placeholder-color); }
        input.api-key-error { animation: blink-red 1s ease-in-out; border-color: #ff4444; }
        @keyframes blink-red {
          0%,100% { border-color: var(--button-border); background: var(--input-background); }
          25%,75% { border-color: #ff4444; background: rgba(255,68,68,0.1); }
          50% { border-color: #ff6666; background: rgba(255,68,68,0.15); }
        }
        .start-button { background: var(--start-button-background); color: var(--start-button-color); border:1px solid var(--start-button-border); padding:8px 16px; border-radius:8px; font-size:13px; font-weight:500; white-space:nowrap; display:flex; align-items:center; gap:6px; }
        .start-button:hover { background: var(--start-button-hover-background); border-color: var(--start-button-hover-border); }
        .start-button.initializing { opacity: 0.5; }
        .shortcut-icons { display:flex; align-items:center; gap:2px; margin-left:4px; }
        .shortcut-icons svg { width:14px; height:14px; }
        .description { color: var(--description-color); font-size:14px; margin-bottom:24px; line-height:1.5; }
        .link { color: var(--link-color); text-decoration: underline; cursor:pointer; }
      `}</style>

      <div className="welcome">Welcome</div>

      <div className="input-group">
        <input
          type="password"
          placeholder="Enter your Gemini API Key"
          defaultValue={localStorage.getItem("apiKey") || ""}
          onInput={handleInput}
          className={showApiKeyError ? "api-key-error" : ""}
        />
        <button onClick={handleStartClick} className={`start-button ${isInitializing ? "initializing" : ""}`}>
          {getStartButtonText()}
        </button>
      </div>

      <p className="description">
        dont have an api key?
        <span onClick={handleAPIKeyHelpClick} className="link" style={{ marginLeft: 6 }}>
          get one here
        </span>
      </p>
    </div>
  );
});

export { MainView };
export default MainView;
