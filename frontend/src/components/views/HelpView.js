import React, { useEffect } from "react";

// ---------- CSS-IN-JS STYLES ---------- //
const styles = {
  container: {
    padding: "12px",
    fontFamily: "Inter, sans-serif",
    userSelect: "none",
  },

  helpContainer: {
    display: "grid",
    gap: "12px",
    paddingBottom: "20px",
  },

  optionGroup: {
    background: "var(--card-background, rgba(255,255,255,0.04))",
    border: "1px solid var(--card-border, rgba(255,255,255,0.1))",
    borderRadius: "6px",
    padding: "16px",
    backdropFilter: "blur(10px)",
  },

  optionLabel: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "12px",
    color: "var(--text-color)",
    fontWeight: 600,
    fontSize: "14px",
    letterSpacing: "0.5px",
    textTransform: "uppercase",
  },

  sectionDescription: {
    color: "var(--description-color, rgba(255,255,255,0.75))",
    fontSize: "12px",
    lineHeight: 1.4,
    userSelect: "text",
  },

  communityLinks: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },

  communityLink: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "6px 10px",
    background: "var(--input-background, rgba(0,0,0,0.2))",
    border: "1px solid var(--input-border, rgba(255,255,255,0.1))",
    borderRadius: "4px",
    color: "var(--link-color, #007aff)",
    fontSize: "11px",
    fontWeight: 500,
    cursor: "pointer",
    transition: "0.15s",
  },

  keyboardSection: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(240px,1fr))",
    gap: "12px",
    marginTop: "8px",
  },

  keyboardGroup: {
    background: "var(--input-background, rgba(0,0,0,0.2))",
    border: "1px solid var(--input-border, rgba(255,255,255,0.1))",
    borderRadius: "4px",
    padding: "10px",
  },

  groupTitle: {
    fontWeight: 600,
    fontSize: "12px",
    color: "var(--text-color)",
    marginBottom: "6px",
    paddingBottom: "3px",
  },

  shortcutItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "3px 0",
    fontSize: "11px",
  },

  keyTag: {
    background: "var(--key-background, rgba(0,0,0,0.3))",
    border: "1px solid var(--key-border, rgba(255,255,255,0.15))",
    padding: "2px 6px",
    color: "var(--text-color)",
    borderRadius: "3px",
    fontSize: "10px",
    fontFamily: "SF Mono, Fira Code, monospace",
  },

  profilesGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))",
    gap: "10px",
    marginTop: "8px",
  },

  profileItem: {
    background: "var(--input-background, rgba(0,0,0,0.2))",
    border: "1px solid var(--input-border, rgba(255,255,255,0.1))",
    borderRadius: "4px",
    padding: "8px",
  },

  usageSteps: {
    marginTop: "8px",
  },

  usageStep: {
    fontSize: "11px",
    lineHeight: 1.3,
    marginBottom: "6px",
  },
};

// ---------- HELPER FUNCTIONS ---------- //
const formatKeybind = (combo) => {
  return combo.split("+").map((key, idx) => (
    <span style={styles.keyTag} key={idx}>
      {key}
    </span>
  ));
};

// ---------- REACT COMPONENT ---------- //
export default function HelpView({ onExternalLinkClick }) {
  const isMac = window.cheddar?.isMacOS ?? navigator.platform.includes("Mac");

  // Default keybinds
  const keybinds = {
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

  // Resize window on mount
  useEffect(() => {
    window.electron?.ipcRenderer?.invoke("update-sizes");
  }, []);

  return (
    <div style={styles.container}>
      <div style={styles.helpContainer}>
        {/* COMMUNITY LINKS */}
        <div style={styles.optionGroup}>
          <div style={styles.optionLabel}>Community & Support</div>

          <div style={styles.communityLinks}>
            <div
              style={styles.communityLink}
              onClick={() => onExternalLinkClick?.("https://cheatingdaddy.com")}
            >
              🌐 Official Website
            </div>
            <div
              style={styles.communityLink}
              onClick={() =>
                onExternalLinkClick?.(
                  "https://github.com/sohzm/cheating-daddy"
                )
              }
            >
              📂 GitHub Repository
            </div>
            <div
              style={styles.communityLink}
              onClick={() =>
                onExternalLinkClick?.("https://discord.gg/GCBdubnXfJ")
              }
            >
              💬 Discord Community
            </div>
          </div>
        </div>

        {/* SHORTCUTS */}
        <div style={styles.optionGroup}>
          <div style={styles.optionLabel}>Keyboard Shortcuts</div>

          <div style={styles.keyboardSection}>
            {/* WINDOW MOVEMENT */}
            <div style={styles.keyboardGroup}>
              <div style={styles.groupTitle}>Window Movement</div>
              {[
                ["Move window up", keybinds.moveUp],
                ["Move window down", keybinds.moveDown],
                ["Move window left", keybinds.moveLeft],
                ["Move window right", keybinds.moveRight],
              ].map(([label, combo], i) => (
                <div style={styles.shortcutItem} key={i}>
                  <span>{label}</span>
                  <div>{formatKeybind(combo)}</div>
                </div>
              ))}
            </div>

            {/* WINDOW CONTROL */}
            <div style={styles.keyboardGroup}>
              <div style={styles.groupTitle}>Window Control</div>

              <div style={styles.shortcutItem}>
                <span>Toggle click-through</span>
                <div>{formatKeybind(keybinds.toggleClickThrough)}</div>
              </div>

              <div style={styles.shortcutItem}>
                <span>Toggle visibility</span>
                <div>{formatKeybind(keybinds.toggleVisibility)}</div>
              </div>
            </div>

            {/* AI ACTIONS */}
            <div style={styles.keyboardGroup}>
              <div style={styles.groupTitle}>AI Actions</div>

              <div style={styles.shortcutItem}>
                <span>Screenshot + next step</span>
                <div>{formatKeybind(keybinds.nextStep)}</div>
              </div>
            </div>

            {/* RESPONSE NAVIGATION */}
            <div style={styles.keyboardGroup}>
              <div style={styles.groupTitle}>Response Navigation</div>

              <div style={styles.shortcutItem}>
                <span>Previous response</span>
                <div>{formatKeybind(keybinds.previousResponse)}</div>
              </div>

              <div style={styles.shortcutItem}>
                <span>Next response</span>
                <div>{formatKeybind(keybinds.nextResponse)}</div>
              </div>

              <div style={styles.shortcutItem}>
                <span>Scroll up</span>
                <div>{formatKeybind(keybinds.scrollUp)}</div>
              </div>

              <div style={styles.shortcutItem}>
                <span>Scroll down</span>
                <div>{formatKeybind(keybinds.scrollDown)}</div>
              </div>
            </div>

            {/* TEXT INPUT */}
            <div style={styles.keyboardGroup}>
              <div style={styles.groupTitle}>Text Input</div>

              <div style={styles.shortcutItem}>
                <span>Send message</span>
                <div style={styles.keyTag}>Enter</div>
              </div>

              <div style={styles.shortcutItem}>
                <span>New line</span>
                <div>
                  <span style={styles.keyTag}>Shift</span>
                  <span style={styles.keyTag}>Enter</span>
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: "12px",
              fontStyle: "italic",
              textAlign: "center",
              color: "var(--description-color)",
              fontSize: "12px",
            }}
          >
            💡 You can customize all shortcuts in Settings.
          </div>
        </div>

        {/* HOW TO USE */}
        <div style={styles.optionGroup}>
          <div style={styles.optionLabel}>How to Use</div>

          <div style={styles.usageSteps}>
            <div style={styles.usageStep}>
              <strong>Start:</strong> Enter your Gemini API key
            </div>
            <div style={styles.usageStep}>
              <strong>Customize:</strong> Set profile, language, layout
            </div>
            <div style={styles.usageStep}>
              <strong>Move Window:</strong> Use arrow key shortcuts
            </div>
            <div style={styles.usageStep}>
              <strong>Click-through:</strong> Use{" "}
              {formatKeybind(keybinds.toggleClickThrough)}
            </div>
            <div style={styles.usageStep}>
              <strong>Ask Questions:</strong> Type or use screenshot shortcut
            </div>
          </div>
        </div>

        {/* PROFILES */}
        <div style={styles.optionGroup}>
          <div style={styles.optionLabel}>Supported Profiles</div>

          <div style={styles.profilesGrid}>
            {[
              ["Job Interview", "Interview help"],
              ["Sales Call", "Sales & objections"],
              ["Business Meeting", "Professional support"],
              ["Presentation", "Public speaking help"],
              ["Negotiation", "Deal-making guidance"],
              ["Exam Assistant", "Exam question help"],
            ].map(([name, desc], i) => (
              <div style={styles.profileItem} key={i}>
                <div style={{ fontWeight: 600 }}>{name}</div>
                <div
                  style={{
                    fontSize: "11px",
                    color: "var(--description-color)",
                    marginTop: "2px",
                  }}
                >
                  {desc}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AUDIO */}
        <div style={styles.optionGroup}>
          <div style={styles.optionLabel}>Audio Input</div>
          <div style={styles.sectionDescription}>
            AI listens to conversations and gives context-aware help.
          </div>
        </div>
      </div>
    </div>
  );
}
