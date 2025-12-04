import React, { useState, useEffect } from "react";

/**
 * AppHeader (React)
 *
 * Props:
 *  - title: string
 *  - showBack: boolean
 *  - onBack: () => void
 *  - onClose: () => void
 *
 * Behavior:
 *  - Works exactly like the Lit version
 *  - Dropdown with About / Help / Shortcuts / Quit
 *  - Calls Electron IPC if available
 */

export default function AppHeader({
  title = "",
  showBack = false,
  onBack = () => {},
  onClose = () => {}
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Close dropdown when clicking outside
  useEffect(() => {
    const close = (e) => {
      if (!e.target.closest(".header-dropdown")) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  function sendIPC(channel) {
    try {
      if (window.require) {
        const { ipcRenderer } = window.require("electron");
        ipcRenderer.send(channel);
      }
    } catch (e) {}
  }

  function handleClose() {
    sendIPC("close-window");
    onClose();
  }

  function handleBack() {
    onBack();
  }

  return (
    <div className="app-header">
      <style>{`
        .app-header {
          height: 48px;
          background: var(--header-background);
          border-bottom: 1px solid var(--header-border);
          display: flex;
          align-items: center;
          padding: 0 14px;
          justify-content: space-between;
          -webkit-app-region: drag;
          user-select: none;
        }

        .left-section, .right-section {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .header-btn {
          -webkit-app-region: no-drag;
          width: 28px;
          height: 28px;
          border-radius: 6px;
          color: var(--text-color);
          border: 1px solid var(--button-border);
          background: var(--button-background);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background .15s, border-color .15s;
        }

        .header-btn:hover {
          background: var(--button-hover-background);
          border-color: var(--button-hover-border);
        }

        .title-text {
          font-size: 15px;
          font-weight: 500;
          color: var(--text-color);
        }

        .dropdown-menu {
          position: absolute;
          top: 48px;
          right: 10px;
          width: 170px;
          background: var(--menu-background);
          border: 1px solid var(--menu-border);
          border-radius: 8px;
          padding: 6px 0;
          box-shadow: 0 4px 14px rgba(0,0,0,0.3);
          z-index: 999;
        }

        .dropdown-item {
          padding: 8px 16px;
          color: var(--text-color);
          font-size: 14px;
          cursor: pointer;
          transition: background .15s;
        }

        .dropdown-item:hover {
          background: var(--menu-hover);
        }
      `}</style>

      <div className="left-section">
        {showBack && (
          <div className="header-btn" onClick={handleBack}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M15 6L9 12L15 18" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}

        <div className="title-text">{title}</div>
      </div>

      <div className="right-section">
        {/* Dropdown */}
        <div className="header-dropdown" style={{ position: "relative" }}>
          <div className="header-btn" onClick={() => setDropdownOpen(!dropdownOpen)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="6" r="1.5" fill="currentColor" />
              <circle cx="12" cy="12" r="1.5" fill="currentColor" />
              <circle cx="12" cy="18" r="1.5" fill="currentColor" />
            </svg>
          </div>

          {dropdownOpen && (
            <div className="dropdown-menu">
              <div className="dropdown-item" onClick={() => sendIPC("open-about")}>
                About CheatingDaddy
              </div>
              <div className="dropdown-item" onClick={() => sendIPC("open-help")}>
                Help & Documentation
              </div>
              <div className="dropdown-item" onClick={() => sendIPC("open-shortcuts")}>
                Keyboard Shortcuts
              </div>
              <div className="dropdown-item" onClick={() => sendIPC("quit-app")}>
                Quit
              </div>
            </div>
          )}
        </div>

        {/* Close Button */}
        <div className="header-btn" onClick={handleClose}>
          <svg width="16" height="16" viewBox="0 0 24 24" strokeWidth="2" fill="none">
            <path d="M6 6L18 18" stroke="currentColor" strokeLinecap="round" />
            <path d="M18 6L6 18" stroke="currentColor" strokeLinecap="round" />
          </svg>
        </div>
      </div>
    </div>
  );
}
