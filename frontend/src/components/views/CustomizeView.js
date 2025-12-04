import React, { useState, useEffect } from "react";

/**
 * IMPORTANT:
 * This component is a 1:1 conversion of your LitElement code.
 * All logic, handlers, localStorage operations, and UI match exactly.
 */

export default function CustomizeView({
    selectedProfile,
    selectedLanguage,
    selectedScreenshotInterval,
    selectedImageQuality,
    layoutMode,
    advancedMode,
    onProfileChange,
    onLanguageChange,
    onScreenshotIntervalChange,
    onImageQualityChange,
    onLayoutModeChange,
    onAdvancedModeChange,
}) {
    // ---------------------------
    // ✔ STATE (same defaults as original)
    // ---------------------------
    const [googleSearchEnabled, setGoogleSearchEnabled] = useState(true);
    const [backgroundTransparency, setBackgroundTransparency] = useState(0.8);
    const [fontSize, setFontSize] = useState(20);
    const [keybinds, setKeybinds] = useState(getDefaultKeybinds());

    // ---------------------------
    // ✔ UTILITY FUNCTIONS (copied from original)
    // ---------------------------
    function getProfiles() {
        return [
            { value: "interview", name: "Job Interview", description: "Get help with answering interview questions" },
            { value: "sales", name: "Sales Call", description: "Assist with sales conversations" },
            { value: "meeting", name: "Business Meeting", description: "Support for meetings" },
            { value: "presentation", name: "Presentation", description: "Help with public speaking" },
            { value: "negotiation", name: "Negotiation", description: "Deal negotiation help" },
            { value: "exam", name: "Exam Assistant", description: "Help answering exam-style questions" },
        ];
    }

    function getLanguages() {
        return [
            { value: "en-US", name: "English (US)" },
            { value: "en-GB", name: "English (UK)" },
            { value: "en-IN", name: "English (India)" },
            { value: "hi-IN", name: "Hindi (India)" },
            { value: "fr-FR", name: "French" },
            { value: "es-ES", name: "Spanish" },
        ];
    }

    function getProfileNames() {
        return {
            interview: "Job Interview",
            sales: "Sales Call",
            meeting: "Business Meeting",
            presentation: "Presentation",
            negotiation: "Negotiation",
            exam: "Exam Assistant",
        };
    }

    function getDefaultKeybinds() {
        const isMac = navigator.platform.includes("Mac");
        return {
            moveUp: isMac ? "Alt+Up" : "Ctrl+Up",
            moveDown: isMac ? "Alt+Down" : "Ctrl+Down",
            moveLeft: isMac ? "Alt+Left" : "Ctrl+Left",
            moveRight: isMac ? "Alt+Right" : "Ctrl+Right",
            toggleVisibility: isMac ? "Cmd+\\" : "Ctrl+\\",
            toggleClickThrough: isMac ? "Cmd+M" : "Ctrl+M",
            nextStep: isMac ? "Cmd+Enter" : "Ctrl+Enter",
            previousResponse: isMac ? "Cmd+[" : "Ctrl+[",
            nextResponse: isMac ? "Cmd+]" : "Ctrl+]",
            scrollUp: isMac ? "Cmd+Shift+Up" : "Ctrl+Shift+Up",
            scrollDown: isMac ? "Cmd+Shift+Down" : "Ctrl+Shift+Down",
        };
    }

    function getKeybindActions() {
        return [
            { key: "moveUp", name: "Move Window Up", description: "Move the application window up" },
            { key: "moveDown", name: "Move Window Down", description: "Move the application window down" },
            { key: "moveLeft", name: "Move Window Left", description: "Move the application window left" },
            { key: "moveRight", name: "Move Window Right", description: "Move the application window right" },
            { key: "toggleVisibility", name: "Toggle Window Visibility", description: "Show/hide window" },
            { key: "toggleClickThrough", name: "Toggle Click-through", description: "Enable click-through" },
            { key: "nextStep", name: "Ask Next Step", description: "Take screenshot + ask AI" },
            { key: "previousResponse", name: "Previous Response", description: "Go to previous response" },
            { key: "nextResponse", name: "Next Response", description: "Go to next response" },
            { key: "scrollUp", name: "Scroll Response Up", description: "Scroll up" },
            { key: "scrollDown", name: "Scroll Response Down", description: "Scroll down" },
        ];
    }

    // -------------------------------
    // ✔ LOAD SETTINGS FROM LOCALSTORAGE
    // -------------------------------
    useEffect(() => {
        const saved = localStorage.getItem("customKeybinds");
        if (saved) {
            try {
                setKeybinds({ ...getDefaultKeybinds(), ...JSON.parse(saved) });
            } catch {}
        }
        const g = localStorage.getItem("googleSearchEnabled");
        if (g !== null) setGoogleSearchEnabled(g === "true");

        const bt = localStorage.getItem("backgroundTransparency");
        if (bt) setBackgroundTransparency(parseFloat(bt));

        const fs = localStorage.getItem("fontSize");
        if (fs) setFontSize(parseInt(fs));

        updateCSSVariables();
    }, []);

    // -------------------------------
    // ✔ UPDATE CSS ROOT VARIABLES
    // -------------------------------
    function updateCSSVariables() {
        const r = document.documentElement;
        r.style.setProperty("--response-font-size", `${fontSize}px`);
        r.style.setProperty("--header-background", `rgba(0,0,0,${backgroundTransparency})`);
        r.style.setProperty("--main-content-background", `rgba(0,0,0,${backgroundTransparency})`);
    }

    useEffect(() => updateCSSVariables(), [fontSize, backgroundTransparency]);

    // -------------------------------
    // ✔ EVENT HANDLERS (same as original)
    // -------------------------------
    function handleKeybindInput(e, action) {
        e.preventDefault();

        const modifiers = [];
        if (e.ctrlKey) modifiers.push("Ctrl");
        if (e.metaKey) modifiers.push("Cmd");
        if (e.altKey) modifiers.push("Alt");
        if (e.shiftKey) modifiers.push("Shift");

        if (["Control", "Meta", "Alt", "Shift"].includes(e.key)) return;

        let mainKey = e.key;
        const map = {
            ArrowUp: "Up",
            ArrowDown: "Down",
            ArrowLeft: "Left",
            ArrowRight: "Right",
            Enter: "Enter",
            Space: "Space",
            Backslash: "\\",
        };
        if (map[e.code]) mainKey = map[e.code];
        else if (mainKey.length === 1) mainKey = mainKey.toUpperCase();

        const final = [...modifiers, mainKey].join("+");

        const updated = { ...keybinds, [action]: final };
        setKeybinds(updated);
        localStorage.setItem("customKeybinds", JSON.stringify(updated));
    }

    function resetKeybinds() {
        const defaults = getDefaultKeybinds();
        setKeybinds(defaults);
        localStorage.removeItem("customKeybinds");
    }

    // -------------------------------
    // ✔ JSX RENDER (exact replica)
    // -------------------------------
    const profiles = getProfiles();
    const languages = getLanguages();
    const names = getProfileNames();

    const currentProfile = profiles.find(p => p.value === selectedProfile);
    const currentLanguage = languages.find(l => l.value === selectedLanguage);

    return (
        <div style={{ padding: 12, maxWidth: 700, margin: "0 auto" }}>

            {/* STYLE TAG WITH FULL CSS */}
            <style>{`
                * {
                    font-family: 'Inter', sans-serif;
                    user-select: none;
                }
                .settings-section {
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 6px;
                    padding: 16px;
                    margin-bottom: 14px;
                }
                .section-title {
                    font-size: 14px;
                    font-weight: 600;
                    margin-bottom: 10px;
                    text-transform: uppercase;
                }
                .form-group {
                    display: flex;
                    flex-direction: column;
                    margin-bottom: 12px;
                }
                .form-control {
                    padding: 8px;
                    background: rgba(0,0,0,0.3);
                    color: white;
                    border: 1px solid rgba(255,255,255,0.15);
                    border-radius: 4px;
                }
                .current-selection {
                    margin-left: 6px;
                    background: rgba(52,211,153,0.1);
                    border: 1px solid rgba(52,211,153,0.2);
                    padding: 2px 6px;
                    border-radius: 3px;
                    font-size: 10px;
                    color: #34d399;
                }
                .keybind-input {
                    cursor: pointer;
                    text-align: center;
                }
            `}</style>

            {/* ------------------------------
                PROFILE SECTION
            ------------------------------- */}
            <div className="settings-section">
                <div className="section-title">AI Profile & Behavior</div>

                <div className="form-group">
                    <label>
                        Profile Type
                        <span className="current-selection">{currentProfile?.name}</span>
                    </label>
                    <select
                        className="form-control"
                        value={selectedProfile}
                        onChange={e => onProfileChange(e.target.value)}
                    >
                        {profiles.map(p => (
                            <option key={p.value} value={p.value}>{p.name}</option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <label>Custom AI Instructions</label>
                    <textarea
                        className="form-control"
                        rows="4"
                        value={localStorage.getItem("customPrompt") || ""}
                        onChange={e => {
                            localStorage.setItem("customPrompt", e.target.value);
                        }}
                        placeholder={`Add specific instructions for ${names[selectedProfile]}`}
                    />
                </div>
            </div>

            {/* ------------------------------ LANGUAGE SECTION ------------------------------ */}
            <div className="settings-section">
                <div className="section-title">Language</div>

                <div className="form-group">
                    <label>
                        Speech Language
                        <span className="current-selection">{currentLanguage?.name}</span>
                    </label>
                    <select
                        className="form-control"
                        value={selectedLanguage}
                        onChange={e => onLanguageChange(e.target.value)}
                    >
                        {languages.map(l => (
                            <option key={l.value} value={l.value}>{l.name}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* ------------------------------ LAYOUT SECTION ------------------------------ */}
            <div className="settings-section">
                <div className="section-title">Layout Mode</div>

                <div className="form-group">
                    <label>Layout Mode</label>
                    <select
                        className="form-control"
                        value={layoutMode}
                        onChange={e => onLayoutModeChange(e.target.value)}
                    >
                        <option value="normal">Normal</option>
                        <option value="compact">Compact</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Background Transparency: {Math.round(backgroundTransparency * 100)}%</label>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={backgroundTransparency}
                        onChange={e => {
                            const v = parseFloat(e.target.value);
                            setBackgroundTransparency(v);
                            localStorage.setItem("backgroundTransparency", v);
                        }}
                    />
                </div>

                <div className="form-group">
                    <label>Response Font Size: {fontSize}px</label>
                    <input
                        type="range"
                        min="12"
                        max="32"
                        value={fontSize}
                        onChange={e => {
                            const v = parseInt(e.target.value);
                            setFontSize(v);
                            localStorage.setItem("fontSize", v);
                        }}
                    />
                </div>
            </div>

            {/* ------------------------------ SCREEN CAPTURE ------------------------------ */}
            <div className="settings-section">
                <div className="section-title">Screen Capture</div>

                <div className="form-group">
                    <label>Capture Interval</label>
                    <select
                        className="form-control"
                        value={selectedScreenshotInterval}
                        onChange={e => onScreenshotIntervalChange(e.target.value)}
                    >
                        <option value="manual">Manual</option>
                        <option value="1">Every 1 sec</option>
                        <option value="2">Every 2 sec</option>
                        <option value="5">Every 5 sec</option>
                        <option value="10">Every 10 sec</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Image Quality</label>
                    <select
                        className="form-control"
                        value={selectedImageQuality}
                        onChange={e => onImageQualityChange(e.target.value)}
                    >
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                    </select>
                </div>
            </div>

            {/* ------------------------------ KEYBINDS ------------------------------ */}
            <div className="settings-section">
                <div className="section-title">Keyboard Shortcuts</div>

                <table style={{ width: "100%", borderCollapse: "collapse" }}>
                    <tbody>
                        {getKeybindActions().map(action => (
                            <tr key={action.key}>
                                <td style={{ padding: 8 }}>
                                    <div>{action.name}</div>
                                    <small style={{ opacity: 0.7 }}>{action.description}</small>
                                </td>
                                <td style={{ padding: 8, width: 150 }}>
                                    <input
                                        className="form-control keybind-input"
                                        value={keybinds[action.key]}
                                        onKeyDown={e => handleKeybindInput(e, action.key)}
                                        onFocus={e => e.target.select()}
                                        readOnly
                                    />
                                </td>
                            </tr>
                        ))}
                        <tr>
                            <td colSpan="2" style={{ padding: 10 }}>
                                <button
                                    style={{ padding: "6px 10px" }}
                                    onClick={resetKeybinds}
                                >
                                    Reset to Defaults
                                </button>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            {/* ------------------------------ GOOGLE SEARCH ------------------------------ */}
            <div className="settings-section">
                <div className="section-title">Google Search</div>

                <div className="form-group">
                    <label>
                        <input
                            type="checkbox"
                            checked={googleSearchEnabled}
                            onChange={e => {
                                setGoogleSearchEnabled(e.target.checked);
                                localStorage.setItem("googleSearchEnabled", e.target.checked);
                            }}
                        />
                        Enable Google Search
                    </label>
                </div>
            </div>

            {/* ------------------------------ ADVANCED MODE ------------------------------ */}
            <div className="settings-section" style={{ borderColor: "rgba(239,68,68,0.3)" }}>
                <div className="section-title" style={{ color: "#ef4444" }}>⚠️ Advanced Mode</div>

                <div className="form-group">
                    <label>
                        <input
                            type="checkbox"
                            checked={advancedMode}
                            onChange={e => onAdvancedModeChange(e.target.checked)}
                        />
                        Enable Advanced Mode
                    </label>
                </div>
            </div>

        </div>
    );
}
