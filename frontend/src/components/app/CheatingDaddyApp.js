import React, { useState, useEffect } from "react";

import AppHeader from "./components/app/AppHeader";
import MainView from "./components/views/MainView";
import CustomizeView from "./components/views/CustomizeView";
import HelpView from "./components/views/HelpView";
import HistoryView from "./components/views/HistoryView";
import AssistantView from "./components/views/AssistantView";
import OnboardingView from "./components/app/OnboardingView";
import AdvancedView from "./components/views/AdvancedView";

export default function CheatingDaddyApp() {
    //
    // -----------------------
    // STATE (converted from Lit properties)
    // -----------------------
    //
    const [currentView, setCurrentView] = useState(
        localStorage.getItem("onboardingCompleted") ? "main" : "onboarding"
    );

    const [statusText, setStatusText] = useState("");
    const [startTime, setStartTime] = useState(null);

    const [responses, setResponses] = useState([]);
    const [currentResponseIndex, setCurrentResponseIndex] = useState(-1);

    const [selectedProfile, setSelectedProfile] = useState(localStorage.getItem("selectedProfile") || "interview");
    const [selectedLanguage, setSelectedLanguage] = useState(localStorage.getItem("selectedLanguage") || "en-US");
    const [selectedScreenshotInterval, setSelectedScreenshotInterval] = useState(localStorage.getItem("selectedScreenshotInterval") || "5");
    const [selectedImageQuality, setSelectedImageQuality] = useState(localStorage.getItem("selectedImageQuality") || "medium");
    const [layoutMode, setLayoutMode] = useState(localStorage.getItem("layoutMode") || "normal");
    const [advancedMode, setAdvancedMode] = useState(localStorage.getItem("advancedMode") === "true");

    const [shouldAnimateResponse, setShouldAnimateResponse] = useState(false);
    const [isClickThrough, setIsClickThrough] = useState(false);

    let awaitingNewResponse = false;
    let currentResponseComplete = true;

    //
    // -----------------------
    // IPC LISTENERS
    // -----------------------
    //
    useEffect(() => {
        if (!window.require) return;

        const { ipcRenderer } = window.require("electron");

        ipcRenderer.on("update-response", (_, response) => {
            handleIncomingResponse(response);
        });

        ipcRenderer.on("update-status", (_, text) => {
            setStatusText(text);
            if (text.includes("Ready") || text.includes("Listening") || text.includes("Error")) {
                currentResponseComplete = true;
            }
        });

        ipcRenderer.on("click-through-toggled", (_, flag) => {
            setIsClickThrough(flag);
        });

        return () => {
            ipcRenderer.removeAllListeners("update-response");
            ipcRenderer.removeAllListeners("update-status");
            ipcRenderer.removeAllListeners("click-through-toggled");
        };
    }, []);

    //
    // -----------------------
    // HANDLE RESPONSES (Converted from Lit logic)
    // -----------------------
    //
    function handleIncomingResponse(response) {
        const isFiller =
            response.length < 30 &&
            (response.includes("hmm") ||
                response.includes("okay") ||
                response.includes("next") ||
                response.includes("continue"));

        setResponses(prev => {
            if (awaitingNewResponse || prev.length === 0) {
                awaitingNewResponse = false;
                currentResponseComplete = false;
                setCurrentResponseIndex(prev.length);
                return [...prev, response];
            }

            if (!currentResponseComplete && !isFiller) {
                const updated = [...prev];
                updated[updated.length - 1] = response;
                return updated;
            }

            currentResponseComplete = false;
            setCurrentResponseIndex(prev.length);
            return [...prev, response];
        });

        setShouldAnimateResponse(true);
    }

    //
    // -----------------------
    // HANDLE MAIN START CLICK
    // -----------------------
    //
    async function handleStart() {
        const apiKey = localStorage.getItem("apiKey")?.trim();

        if (!apiKey) {
            window.__triggerApiKeyError?.();
            return;
        }

        await window.cheddar.initializeGemini(selectedProfile, selectedLanguage);
        window.cheddar.startCapture(selectedScreenshotInterval, selectedImageQuality);

        setResponses([]);
        setCurrentResponseIndex(-1);
        setStartTime(Date.now());
        setCurrentView("assistant");
    }

    async function handleSendText(message) {
        const result = await window.cheddar.sendTextMessage(message);
        if (result.success) {
            awaitingNewResponse = true;
        } else {
            setStatusText("Error sending message: " + result.error);
        }
    }

    //
    // -----------------------
    // NAVIGATION LOGIC (converted from Lit)
    // -----------------------
    //
    function renderView() {
        switch (currentView) {
            case "onboarding":
                return (
                    <OnboardingView
                        onComplete={() => setCurrentView("main")}
                    />
                );

            case "main":
                return (
                    <MainView
                        onStart={handleStart}
                        onAPIKeyHelp={handleAPIKeyHelp}
                        onLayoutModeChange={handleLayoutChange}
                    />
                );

            case "customize":
                return (
                    <CustomizeView
                        selectedProfile={selectedProfile}
                        selectedLanguage={selectedLanguage}
                        selectedScreenshotInterval={selectedScreenshotInterval}
                        selectedImageQuality={selectedImageQuality}
                        layoutMode={layoutMode}
                        advancedMode={advancedMode}
                        onProfileChange={setSelectedProfile}
                        onLanguageChange={setSelectedLanguage}
                        onScreenshotIntervalChange={setSelectedScreenshotInterval}
                        onImageQualityChange={setSelectedImageQuality}
                        onLayoutModeChange={handleLayoutChange}
                        onAdvancedModeChange={setAdvancedMode}
                    />
                );

            case "help":
                return <HelpView />;

            case "history":
                return <HistoryView />;

            case "advanced":
                return <AdvancedView />;

            case "assistant":
                return (
                    <AssistantView
                        responses={responses}
                        currentResponseIndex={currentResponseIndex}
                        selectedProfile={selectedProfile}
                        onSendText={handleSendText}
                        shouldAnimateResponse={shouldAnimateResponse}
                        onIndexChange={index => setCurrentResponseIndex(index)}
                        onAnimationComplete={() => {
                            setShouldAnimateResponse(false);
                            currentResponseComplete = true;
                        }}
                    />
                );

            default:
                return <div>Unknown view: {currentView}</div>;
        }
    }

    //
    // -----------------------
    // HELPERS
    // -----------------------
    //
    async function handleAPIKeyHelp() {
        if (!window.require) return;
        const { ipcRenderer } = window.require("electron");
        await ipcRenderer.invoke("open-external", "https://cheatingdaddy.com/help/api-key");
    }

    function handleLayoutChange(mode) {
        setLayoutMode(mode);
        localStorage.setItem("layoutMode", mode);

        if (mode === "compact") {
            document.documentElement.classList.add("compact-layout");
        } else {
            document.documentElement.classList.remove("compact-layout");
        }
    }

    //
    // -----------------------
    // RENDER ROOT LAYOUT
    // -----------------------
    //
    return (
        <div className="window-root">
            <style>{`
                .window-root {
                    width: 100%;
                    height: 100vh;
                    background: var(--background-transparent);
                    display: flex;
                    flex-direction: column;
                }

                .main-content {
                    flex: 1;
                    padding: var(--main-content-padding);
                    overflow-y: auto;
                    background: var(--main-content-background);
                }

                .assistant-view {
                    padding: 10px !important;
                    border: none !important;
                }

                .onboarding-view {
                    padding: 0 !important;
                    background: transparent !important;
                }
            `}</style>

            <AppHeader
                title=""
                currentView={currentView}
                onBack={() => setCurrentView("main")}
                onClose={() => setCurrentView("main")}
                onCustomizeClick={() => setCurrentView("customize")}
                onHelpClick={() => setCurrentView("help")}
                onHistoryClick={() => setCurrentView("history")}
                onAdvancedClick={() => setCurrentView("advanced")}
                isClickThrough={isClickThrough}
            />

            <div className={`main-content ${
                currentView === "assistant"
                    ? "assistant-view"
                    : currentView === "onboarding"
                        ? "onboarding-view"
                        : "with-border"
            }`}>
                {renderView()}
            </div>
        </div>
    );
}
