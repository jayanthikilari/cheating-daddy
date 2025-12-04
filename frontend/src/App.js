import React, { useState } from "react";

import CustomizeView from "./components/views/CustomizeView";
import MainView from "./components/views/MainView";
import HelpView from "./components/views/HelpView";
import HistoryView from "./components/views/HistoryView";
import AssistantView from "./components/views/AssistantView";
import AdvancedView from "./components/views/AdvancedView";
import OnboardingView from "./components/views/OnboardingView";

function App() {
    const [currentView, setCurrentView] = useState("onboarding");

    // Chat State
    const [responses, setResponses] = useState([]);
    const [currentResponseIndex, setCurrentResponseIndex] = useState(-1);

    const completeOnboarding = () => {
        setCurrentView("main");
    };

    // -----------------------------
    //  SEND MESSAGE TO GEMINI API
    // -----------------------------
    async function handleSendText(message) {
  if (!message) return;
  const userText = `You: ${message}`;
  const newList = [...responses, userText];
  setResponses(newList);
  setCurrentResponseIndex(newList.length - 1);

  try {
    const res = await fetch("http://localhost:5000/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message })
    });

    if (!res.ok) {
      const err = await res.json();
      console.error("Backend error:", err);
      setResponses([...newList, `AI: Error: ${err.error || "Unknown"} `]);
      return;
    }

    const data = await res.json();
    const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text 
                   || data.candidates?.[0]?.output
                   || "No response received.";

    const botText = `AI: ${aiText}`;
    const updated = [...newList, botText];
    setResponses(updated);
    setCurrentResponseIndex(updated.length - 1);
  } catch (err) {
    console.error("Fetch error:", err);
  }
}


    return (
        <>
            {currentView === "onboarding" && (
                <OnboardingView onComplete={completeOnboarding} />
            )}

            {currentView === "main" && (
                <MainView
                    onStart={() => setCurrentView("assistant")}
                    onAPIKeyHelp={() => setCurrentView("help")}
                    onLayoutModeChange={(mode) => console.log("layout:", mode)}
                />
            )}

            {currentView === "customize" && <CustomizeView />}
            {currentView === "help" && <HelpView />}
            {currentView === "history" && <HistoryView />}

            {currentView === "assistant" && (
                <AssistantView
                    responses={responses}
                    currentResponseIndex={currentResponseIndex}
                    onSendText={handleSendText}
                    onIndexChange={(i) => setCurrentResponseIndex(i)}
                />
            )}

            {currentView === "advanced" && <AdvancedView />}
        </>
    );
}

export default App;
