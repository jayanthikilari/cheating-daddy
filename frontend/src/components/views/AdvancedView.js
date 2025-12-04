import React, { useEffect, useState } from "react";
import { resizeLayout } from "../../utils/windowResize";

export default function AdvancedView() {
    // ----------------------------
    // STATE (converted from Lit properties)
    // ----------------------------
    const [isClearing, setIsClearing] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [statusType, setStatusType] = useState("");

    // Rate limit
    const [throttleTokens, setThrottleTokens] = useState(true);
    const [maxTokensPerMin, setMaxTokensPerMin] = useState(1000000);
    const [throttleAtPercent, setThrottleAtPercent] = useState(75);

    // Content protection
    const [contentProtection, setContentProtection] = useState(true);

    // ----------------------------
    // LOAD SETTINGS ON MOUNT
    // ----------------------------
    useEffect(() => {
        resizeLayout();
        loadRateLimitSettings();
        loadContentProtectionSetting();
    }, []);

    function loadRateLimitSettings() {
        const t = localStorage.getItem("throttleTokens");
        const m = localStorage.getItem("maxTokensPerMin");
        const p = localStorage.getItem("throttleAtPercent");

        if (t !== null) setThrottleTokens(t === "true");
        if (m !== null) setMaxTokensPerMin(parseInt(m) || 1000000);
        if (p !== null) setThrottleAtPercent(parseInt(p) || 75);
    }

    function loadContentProtectionSetting() {
        const cp = localStorage.getItem("contentProtection");
        setContentProtection(cp ? cp === "true" : true);
    }

    // ----------------------------
    // CONTENT PROTECTION
    // ----------------------------
    async function handleContentProtectionChange(e) {
        const value = e.target.checked;
        setContentProtection(value);
        localStorage.setItem("contentProtection", value.toString());

        if (window.require) {
            const { ipcRenderer } = window.require("electron");
            try {
                await ipcRenderer.invoke("update-content-protection", value);
            } catch (err) {
                console.error("Content protection error:", err);
            }
        }
    }

    // ----------------------------
    // RATE LIMIT
    // ----------------------------
    function handleThrottleTokensChange(e) {
        const checked = e.target.checked;
        setThrottleTokens(checked);
        localStorage.setItem("throttleTokens", checked.toString());
    }

    function handleMaxTokensChange(e) {
        const val = parseInt(e.target.value, 10);
        if (!isNaN(val) && val > 0) {
            setMaxTokensPerMin(val);
            localStorage.setItem("maxTokensPerMin", val.toString());
        }
    }

    function handleThrottlePercentChange(e) {
        const val = parseInt(e.target.value, 10);
        if (!isNaN(val) && val >= 0 && val <= 100) {
            setThrottleAtPercent(val);
            localStorage.setItem("throttleAtPercent", val.toString());
        }
    }

    function resetRateLimitSettings() {
        setThrottleTokens(true);
        setMaxTokensPerMin(1000000);
        setThrottleAtPercent(75);

        localStorage.removeItem("throttleTokens");
        localStorage.removeItem("maxTokensPerMin");
        localStorage.removeItem("throttleAtPercent");
    }

    // ----------------------------
    // CLEAR LOCAL DATA
    // ----------------------------
    async function clearLocalData() {
        if (isClearing) return;

        setIsClearing(true);
        setStatusMessage("");
        setStatusType("");

        try {
            localStorage.clear();
            sessionStorage.clear();

            // IndexedDB
            const dbs = await indexedDB.databases();
            await Promise.all(
                dbs.map(
                    db =>
                        new Promise(resolve => {
                            const req = indexedDB.deleteDatabase(db.name);
                            req.onsuccess = resolve;
                            req.onerror = resolve;
                            req.onblocked = resolve;
                        })
                )
            );

            // Caches
            if ("caches" in window) {
                const cacheNames = await caches.keys();
                await Promise.all(cacheNames.map(c => caches.delete(c)));
            }

            setStatusMessage(
                `✅ Successfully cleared all local data (${dbs.length} databases, localStorage, sessionStorage, caches)`
            );
            setStatusType("success");

            setTimeout(() => {
                setStatusMessage("🔄 Closing application...");
                setTimeout(async () => {
                    if (window.require) {
                        const { ipcRenderer } = window.require("electron");
                        await ipcRenderer.invoke("quit-application");
                    }
                }, 1000);
            }, 2000);
        } catch (err) {
            setStatusMessage(`❌ Error clearing data: ${err.message}`);
            setStatusType("error");
        } finally {
            setIsClearing(false);
        }
    }

    // ----------------------------
    // RENDER UI
    // ----------------------------
    return (
        <div className="advanced-container">
            <style>{`
                * {
                    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                    cursor: default;
                    user-select: none;
                }

                .advanced-container {
                    padding: 12px;
                    max-width: 700px;
                    margin: 0 auto;
                    display: grid;
                    gap: 12px;
                    padding-bottom: 20px;
                }

                .advanced-section {
                    background: var(--card-background, rgba(255, 255, 255, 0.04));
                    border: 1px solid var(--card-border, rgba(255, 255, 255, 0.1));
                    border-radius: 6px;
                    padding: 16px;
                    backdrop-filter: blur(10px);
                }

                .danger-section {
                    border-color: rgba(239, 68, 68, 0.3);
                    background: rgba(239, 68, 68, 0.05);
                }

                .section-title {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 12px;
                    font-size: 14px;
                    font-weight: 600;
                    color: var(--text-color);
                    text-transform: uppercase;
                }

                .section-title.danger {
                    color: #ef4444;
                }

                .advanced-description {
                    font-size: 12px;
                    color: rgba(255, 255, 255, 0.7);
                    margin-bottom: 16px;
                }

                .checkbox-group {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    background: rgba(255,255,255,0.02);
                    border-radius: 4px;
                    padding: 8px;
                }

                .checkbox-input {
                    width: 14px;
                    height: 14px;
                }

                .form-description {
                    font-size: 11px;
                    color: rgba(255,255,255,0.5);
                }

                .form-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 12px;
                }

                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 6px;
                }

                .form-control {
                    background: rgba(0,0,0,0.3);
                    border: 1px solid rgba(255,255,255,0.15);
                    padding: 8px 10px;
                    border-radius: 4px;
                    color: white;
                }

                .danger-box {
                    background: rgba(239, 68, 68, 0.08);
                    border: 1px solid rgba(239, 68, 68, 0.2);
                    border-radius: 4px;
                    padding: 12px;
                    display: flex;
                    gap: 8px;
                    color: #ef4444;
                    margin-bottom: 16px;
                }

                .action-button {
                    background: rgba(255,255,255,0.1);
                    color: white;
                    border: 1px solid rgba(255,255,255,0.15);
                    padding: 8px 12px;
                    border-radius: 4px;
                    font-size: 11px;
                    cursor: pointer;
                }

                .danger-button {
                    background: rgba(239, 68, 68, 0.1);
                    border-color: rgba(239, 68, 68, 0.3);
                    color: #ef4444;
                }

                .status-message {
                    margin-top: 12px;
                    padding: 8px 12px;
                    border-radius: 4px;
                    font-size: 11px;
                }

                .status-success {
                    background: rgba(34,197,94,0.1);
                    color: #22c55e;
                    border: 1px solid rgba(34,197,94,0.2);
                }

                .status-error {
                    background: rgba(239,68,68,0.1);
                    color: #ef4444;
                    border: 1px solid rgba(239,68,68,0.2);
                }
            `}</style>

            {/* ---------- Content Protection ---------- */}
            <div className="advanced-section">
                <div className="section-title">🔒 Content Protection</div>

                <p className="advanced-description">
                    Content protection hides the app from screen sharing/recording software.
                </p>

                <div className="checkbox-group">
                    <input
                        type="checkbox"
                        className="checkbox-input"
                        checked={contentProtection}
                        onChange={handleContentProtectionChange}
                    />
                    <span>Enable content protection (stealth mode)</span>
                </div>

                <p className="form-description" style={{ marginLeft: "22px" }}>
                    {contentProtection
                        ? "The application is currently invisible to screen sharing software."
                        : "The application is currently visible to screen sharing software."}
                </p>
            </div>

            {/* ---------- Rate Limiting ---------- */}
            <div className="advanced-section">
                <div className="section-title">⏱️ Rate Limiting</div>

                <div className="checkbox-group">
                    <input
                        type="checkbox"
                        className="checkbox-input"
                        checked={throttleTokens}
                        onChange={handleThrottleTokensChange}
                    />
                    <span>Throttle tokens when close to limit</span>
                </div>

                <div className={`rate-limit-controls ${throttleTokens ? "enabled" : ""}`}>
                    <div className="form-row">
                        <div className="form-group">
                            <label>Max Tokens Per Minute</label>
                            <input
                                type="number"
                                className="form-control"
                                value={maxTokensPerMin}
                                onChange={handleMaxTokensChange}
                                disabled={!throttleTokens}
                            />
                        </div>

                        <div className="form-group">
                            <label>Throttle At Percent</label>
                            <input
                                type="number"
                                className="form-control"
                                value={throttleAtPercent}
                                onChange={handleThrottlePercentChange}
                                disabled={!throttleTokens}
                            />
                            <div className="form-description">
                                {throttleAtPercent}% ={" "}
                                {Math.floor((maxTokensPerMin * throttleAtPercent) / 100)} tokens
                            </div>
                        </div>
                    </div>

                    <button
                        className="action-button"
                        onClick={resetRateLimitSettings}
                        disabled={!throttleTokens}
                        style={{ marginTop: "10px" }}
                    >
                        Reset to Defaults
                    </button>
                </div>
            </div>

            {/* ---------- Data Management ---------- */}
            <div className="advanced-section danger-section">
                <div className="section-title danger">🗑️ Data Management</div>

                <div className="danger-box">
                    ⚠️ <span>This action permanently deletes all local data.</span>
                </div>

                <button
                    className="action-button danger-button"
                    onClick={clearLocalData}
                    disabled={isClearing}
                >
                    {isClearing ? "🔄 Clearing..." : "🗑️ Clear All Local Data"}
                </button>

                {statusMessage && (
                    <div
                        className={`status-message ${
                            statusType === "success" ? "status-success" : "status-error"
                        }`}
                    >
                        {statusMessage}
                    </div>
                )}
            </div>
        </div>
    );
}
