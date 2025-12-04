import React, { useEffect, useState, useRef } from "react";

/**
 * HistoryView.jsx
 * - React conversion of your Lit-based HistoryView
 * - Integrates with `cheddar.getAllConversationSessions()` and localStorage savedResponses
 * - Uses Electron IPC if available (window.require / window.electron)
 *
 * Usage:
 * <HistoryView />
 */

const styles = {
  host: {
    height: "100%",
    display: "flex",
    flexDirection: "column",
    width: "100%",
    fontFamily: "Inter, sans-serif",
    userSelect: "none",
  },
  container: {
    height: "100%",
    display: "flex",
    flexDirection: "column",
  },
  tabsContainer: {
    display: "flex",
    gap: "8px",
    marginBottom: "16px",
    borderBottom: "1px solid var(--button-border)",
    paddingBottom: "8px",
  },
  tab: (active) => ({
    background: active ? "var(--focus-box-shadow)" : "transparent",
    color: active ? "var(--text-color)" : "var(--description-color)",
    border: "none",
    padding: "8px 16px",
    borderRadius: "4px 4px 0 0",
    fontSize: "12px",
    fontWeight: 500,
    cursor: "pointer",
    borderBottom: active ? "2px solid var(--focus-border-color)" : "none",
  }),
  sessionsList: {
    flex: 1,
    overflowY: "auto",
    marginBottom: "16px",
    paddingBottom: "20px",
  },
  sessionItem: {
    background: "var(--input-background)",
    border: "1px solid var(--button-border)",
    borderRadius: "6px",
    padding: "12px",
    marginBottom: "8px",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  sessionItemHover: {
    background: "var(--hover-background)",
    borderColor: "var(--focus-border-color)",
  },
  sessionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "6px",
  },
  sessionDate: {
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--text-color)",
  },
  sessionTime: {
    fontSize: "11px",
    color: "var(--description-color)",
  },
  sessionPreview: {
    fontSize: "11px",
    color: "var(--description-color)",
    lineHeight: 1.3,
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  },
  conversationView: {
    flex: 1,
    overflowY: "auto",
    background: "var(--main-content-background)",
    border: "1px solid var(--button-border)",
    borderRadius: "6px",
    padding: "12px",
    paddingBottom: "20px",
    userSelect: "text",
    cursor: "text",
  },
  message: (type) => ({
    marginBottom: "6px",
    padding: "6px 10px",
    borderLeft: `3px solid ${type === "user" ? "#5865f2" : "#ed4245"}`,
    fontSize: "12px",
    lineHeight: 1.4,
    background: "var(--input-background)",
    borderRadius: "0 4px 4px 0",
    userSelect: "text",
    cursor: "text",
  }),
  backHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
  },
  backButton: {
    background: "var(--button-background)",
    color: "var(--text-color)",
    border: "1px solid var(--button-border)",
    padding: "6px 12px",
    borderRadius: "4px",
    fontSize: "11px",
    fontWeight: 500,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "6px",
    transition: "all 0.15s ease",
  },
  legend: {
    display: "flex",
    gap: "12px",
    alignItems: "center",
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: "4px",
    fontSize: "11px",
    color: "var(--description-color)",
  },
  legendDot: (type) => ({
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    backgroundColor: type === "user" ? "#5865f2" : "#ed4245",
  }),
  emptyState: {
    textAlign: "center",
    color: "var(--description-color)",
    fontSize: "12px",
    marginTop: "32px",
  },
  emptyStateTitle: {
    fontSize: "16px",
    fontWeight: 600,
    marginBottom: "6px",
    color: "var(--text-color)",
  },
  savedResponseItem: {
    background: "var(--input-background)",
    border: "1px solid var(--button-border)",
    borderRadius: "6px",
    padding: "12px",
    marginBottom: "8px",
    transition: "all 0.15s ease",
  },
  savedResponseHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "8px",
  },
  savedResponseProfile: {
    fontSize: "11px",
    fontWeight: 600,
    color: "var(--focus-border-color)",
    textTransform: "capitalize",
  },
  savedResponseDate: {
    fontSize: "10px",
    color: "var(--description-color)",
  },
  savedResponseContent: {
    fontSize: "12px",
    color: "var(--text-color)",
    lineHeight: 1.4,
    userSelect: "text",
    cursor: "text",
  },
  deleteButton: {
    background: "transparent",
    color: "var(--description-color)",
    border: "none",
    padding: "4px",
    borderRadius: "4px",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
};

/* ---------- Helper utilities ---------- */

function safeParseJSON(item, fallback) {
  try {
    return JSON.parse(item || "null") || fallback;
  } catch (e) {
    return fallback;
  }
}

export default function HistoryView() {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("sessions");
  const [savedResponses, setSavedResponses] = useState(() => safeParseJSON(localStorage.getItem("savedResponses"), []));
  const containerRef = useRef(null);

  // Load sessions from cheddar on mount
  useEffect(() => {
    let mounted = true;

    async function loadSessions() {
      setLoading(true);
      try {
        if (window.cheddar && typeof window.cheddar.getAllConversationSessions === "function") {
          const result = await window.cheddar.getAllConversationSessions();
          if (mounted) {
            setSessions(Array.isArray(result) ? result : []);
          }
        } else if (window.require) {
          // If cheddar unavailable but IPC can return sessions (fallback)
          const { ipcRenderer } = window.require("electron");
          try {
            const result = await ipcRenderer.invoke("get-all-conversation-sessions");
            if (mounted) setSessions(Array.isArray(result) ? result : []);
          } catch (err) {
            console.warn("IPC get-all-conversation-sessions failed", err);
            if (mounted) setSessions([]);
          }
        } else {
          // No cheddar nor IPC — empty
          setSessions([]);
        }
      } catch (error) {
        console.error("Error loading conversation sessions:", error);
        setSessions([]);
      } finally {
        setLoading(false);
      }
    }

    // request layout resize (mimics resizeLayout)
    try {
      window.electron?.ipcRenderer?.invoke("update-sizes");
    } catch (_) {}

    loadSessions();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    // persist savedResponses whenever they change
    localStorage.setItem("savedResponses", JSON.stringify(savedResponses));
  }, [savedResponses]);

  // Formatters
  function formatDate(timestamp) {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function formatTime(timestamp) {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  }

  function formatTimestamp(timestamp) {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function getSessionPreview(session) {
    if (!session || !session.conversationHistory || session.conversationHistory.length === 0) return "No conversation yet";
    const firstTurn = session.conversationHistory[0];
    const preview = firstTurn.transcription || firstTurn.ai_response || "Empty conversation";
    return preview.length > 100 ? preview.substring(0, 100) + "..." : preview;
  }

  function handleSessionClick(session) {
    setSelectedSession(session);
  }

  function handleBackClick() {
    setSelectedSession(null);
  }

  function handleTabClick(tab) {
    setActiveTab(tab);
  }

  function deleteSavedResponse(index) {
    const updated = savedResponses.filter((_, i) => i !== index);
    setSavedResponses(updated);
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

  function renderSessionsList() {
    if (loading) {
      return <div style={styles.emptyState}>Loading conversation history...</div>;
    }

    if (!sessions || sessions.length === 0) {
      return (
        <div style={styles.emptyState}>
          <div style={styles.emptyStateTitle}>No conversations yet</div>
          <div>Start a session to see your conversation history here</div>
        </div>
      );
    }

    return (
      <div style={styles.sessionsList} ref={containerRef}>
        {sessions.map((session) => (
          <div
            key={session.id || session.timestamp}
            style={styles.sessionItem}
            onClick={() => handleSessionClick(session)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSessionClick(session);
            }}
          >
            <div style={styles.sessionHeader}>
              <div style={styles.sessionDate}>{formatDate(session.timestamp)}</div>
              <div style={styles.sessionTime}>{formatTime(session.timestamp)}</div>
            </div>
            <div style={styles.sessionPreview}>{getSessionPreview(session)}</div>
          </div>
        ))}
      </div>
    );
  }

  function renderSavedResponses() {
    if (!savedResponses || savedResponses.length === 0) {
      return (
        <div style={styles.emptyState}>
          <div style={styles.emptyStateTitle}>No saved responses</div>
          <div>Use the save button during conversations to save important responses</div>
        </div>
      );
    }

    const profileNames = getProfileNames();

    return (
      <div style={styles.sessionsList}>
        {savedResponses.map((saved, index) => (
          <div style={styles.savedResponseItem} key={index}>
            <div style={styles.savedResponseHeader}>
              <div>
                <div style={styles.savedResponseProfile}>{profileNames[saved.profile] || saved.profile}</div>
                <div style={styles.savedResponseDate}>{formatTimestamp(saved.timestamp)}</div>
              </div>
              <button
                style={styles.deleteButton}
                title="Delete saved response"
                onClick={() => deleteSavedResponse(index)}
              >
                <svg width="16px" height="16px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M6 6L18 18M6 18L18 6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <div style={styles.savedResponseContent}>{saved.response}</div>
          </div>
        ))}
      </div>
    );
  }

  function renderConversationView() {
    if (!selectedSession) return null;

    const conversationHistory = selectedSession.conversationHistory || [];

    // Flatten the conversation turns into messages
    const messages = [];
    conversationHistory.forEach((turn) => {
      if (turn.transcription) {
        messages.push({ type: "user", content: turn.transcription, timestamp: turn.timestamp });
      }
      if (turn.ai_response) {
        messages.push({ type: "ai", content: turn.ai_response, timestamp: turn.timestamp });
      }
    });

    return (
      <div style={{ ...styles.container, padding: 0 }}>
        <div style={styles.backHeader}>
          <button style={styles.backButton} onClick={handleBackClick}>
            <svg width="16px" height="16px" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" color="currentColor">
              <path d="M15 6L9 12L15 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Back to Sessions
          </button>
          <div style={styles.legend}>
            <div style={styles.legendItem}>
              <div style={styles.legendDot("user")} />
              <span>Them</span>
            </div>
            <div style={styles.legendItem}>
              <div style={styles.legendDot("ai")} />
              <span>Suggestion</span>
            </div>
          </div>
        </div>

        <div style={styles.conversationView}>
          {messages.length > 0 ? (
            messages.map((message, idx) => (
              <div key={idx} style={styles.message(message.type)}>
                {message.content}
              </div>
            ))
          ) : (
            <div style={styles.emptyState}>No conversation data available</div>
          )}
        </div>
      </div>
    );
  }

  // Main render
  return selectedSession ? (
    <div style={styles.host}>{renderConversationView()}</div>
  ) : (
    <div style={styles.host}>
      <div style={styles.tabsContainer}>
        <button style={styles.tab(activeTab === "sessions")} onClick={() => handleTabClick("sessions")}>
          Conversation History
        </button>
        <button style={styles.tab(activeTab === "saved")} onClick={() => handleTabClick("saved")}>
          Saved Responses ({savedResponses.length})
        </button>
      </div>

      {activeTab === "sessions" ? renderSessionsList() : renderSavedResponses()}
    </div>
  );
}
