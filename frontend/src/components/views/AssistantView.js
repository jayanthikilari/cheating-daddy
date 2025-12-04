import React, { useEffect, useRef, useState } from "react";

export default function AssistantView({
    responses = [],
    currentResponseIndex = -1,
    selectedProfile = "interview",
    onSendText = () => {},
    shouldAnimateResponse = false,
    onIndexChange = () => {},
    onAnimationComplete = () => {}
}) {
    const containerRef = useRef(null);
    const inputRef = useRef(null);

    const [lastAnimatedWordIndex, setLastAnimatedWordIndex] = useState(0);
    const [savedResponses, setSavedResponses] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("savedResponses") || "[]");
        } catch {
            return [];
        }
    });

    // -----------------------------
    // Get current response
    // -----------------------------
    const profileNames = {
        interview: "Job Interview",
        sales: "Sales Call",
        meeting: "Business Meeting",
        presentation: "Presentation",
        negotiation: "Negotiation",
        exam: "Exam Assistant",
    };

    function getCurrentResponse() {
        if (responses.length > 0 && currentResponseIndex >= 0) {
            return responses[currentResponseIndex];
        }
        return `Hey, I'm listening to your ${profileNames[selectedProfile] || "session"}?`;
    }

    // -----------------------------
    // Markdown + word animation
    // -----------------------------
    function renderMarkdown(content) {
        if (window.marked) {
            window.marked.setOptions({
                breaks: true,
                gfm: true,
                sanitize: false
            });

            let html = window.marked.parse(content);
            html = wrapWords(html);
            return html;
        }
        return content;
    }

    function wrapWords(html) {
        const parser = new DOMParser();
        const doc = parser.parseFromString(html, "text/html");
        const skipTags = ["PRE"];

        function wrap(node) {
            if (node.nodeType === 3 && node.textContent.trim() && !skipTags.includes(node.parentNode.tagName)) {
                const parts = node.textContent.split(/(\s+)/);
                const frag = document.createDocumentFragment();

                parts.forEach(part => {
                    if (part.trim()) {
                        const span = document.createElement("span");
                        span.setAttribute("data-word", "");
                        span.textContent = part;
                        frag.appendChild(span);
                    } else {
                        frag.appendChild(document.createTextNode(part));
                    }
                });

                node.parentNode.replaceChild(frag, node);
            } else if (node.nodeType === 1 && !skipTags.includes(node.tagName)) {
                Array.from(node.childNodes).forEach(wrap);
            }
        }

        Array.from(doc.body.childNodes).forEach(wrap);
        return doc.body.innerHTML;
    }

    // -----------------------------
    // Render + animate response
    // -----------------------------
    useEffect(() => {
        if (!containerRef.current) return;

        const container = containerRef.current;
        const rendered = renderMarkdown(getCurrentResponse());

        container.innerHTML = rendered;

        const words = container.querySelectorAll("[data-word]");

        if (!shouldAnimateResponse) {
            words.forEach(w => w.classList.add("visible"));
            setLastAnimatedWordIndex(words.length);
            return;
        }

        // Animate word-by-word
        for (let i = 0; i < lastAnimatedWordIndex; i++) {
            if (words[i]) words[i].classList.add("visible");
        }

        for (let i = lastAnimatedWordIndex; i < words.length; i++) {
            words[i].classList.remove("visible");
            setTimeout(() => {
                words[i].classList.add("visible");
                if (i === words.length - 1) {
                    onAnimationComplete();
                }
            }, (i - lastAnimatedWordIndex) * 100);
        }

        setLastAnimatedWordIndex(words.length);
    }, [responses, currentResponseIndex]);

    // -----------------------------
    // IPC LISTENERS (scroll + nav)
    // -----------------------------
    useEffect(() => {
        if (!window.require) return;
        const { ipcRenderer } = window.require("electron");

        const scrollUp = () => scroll(-0.3);
        const scrollDown = () => scroll(0.3);

        const prev = () => handleIndexChange(currentResponseIndex - 1);
        const next = () => handleIndexChange(currentResponseIndex + 1);

        ipcRenderer.on("scroll-response-up", scrollUp);
        ipcRenderer.on("scroll-response-down", scrollDown);

        ipcRenderer.on("navigate-previous-response", prev);
        ipcRenderer.on("navigate-next-response", next);

        return () => {
            ipcRenderer.removeAllListeners("scroll-response-up");
            ipcRenderer.removeAllListeners("scroll-response-down");
            ipcRenderer.removeAllListeners("navigate-previous-response");
            ipcRenderer.removeAllListeners("navigate-next-response");
        };
    }, [currentResponseIndex]);

    function scroll(percent) {
        const c = containerRef.current;
        if (!c) return;

        const amount = c.clientHeight * percent;
        c.scrollTop = Math.min(
            c.scrollHeight - c.clientHeight,
            Math.max(0, c.scrollTop + amount)
        );
    }

    // -----------------------------
    // Navigation
    // -----------------------------
    function handleIndexChange(i) {
        if (i < 0 || i >= responses.length) return;
        onIndexChange(i);
        setLastAnimatedWordIndex(0);
    }

    // -----------------------------
    // Save response
    // -----------------------------
    const currentResponse = getCurrentResponse();

    function isSaved() {
        return savedResponses.some(r => r.response === currentResponse);
    }

    function save() {
        if (!currentResponse || isSaved()) return;

        const updated = [
            ...savedResponses,
            {
                response: currentResponse,
                profile: selectedProfile,
                timestamp: new Date().toISOString()
            }
        ];

        setSavedResponses(updated);
        localStorage.setItem("savedResponses", JSON.stringify(updated));
    }

    // -----------------------------
    // Handle send text
    // -----------------------------
    async function handleSend() {
        if (!inputRef.current.value.trim()) return;
        const msg = inputRef.current.value.trim();
        inputRef.current.value = "";
        await onSendText(msg);
    }

    function handleKey(e) {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    }

    const responseCounter =
        responses.length > 0 ? `${currentResponseIndex + 1}/${responses.length}` : "";

    return (
        <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
            <style>{`
                .response-container {
                    height: calc(100% - 60px);
                    overflow-y: auto;
                    border-radius: 10px;
                    padding: 16px;
                    background: var(--main-content-background);
                    line-height: 1.6;
                    font-size: var(--response-font-size, 18px);
                    user-select: text;
                }

                [data-word] {
                    opacity: 0;
                    filter: blur(10px);
                    transition: opacity 0.5s, filter 0.5s;
                }

                [data-word].visible {
                    opacity: 1;
                    filter: blur(0px);
                }

                .text-input-container {
                    display: flex;
                    gap: 10px;
                    margin-top: 10px;
                    align-items: center;
                }

                .text-input-container input {
                    flex: 1;
                    background: var(--input-background);
                    border: 1px solid var(--button-border);
                    padding: 10px 14px;
                    border-radius: 8px;
                    color: black;
                }

                .nav-button {
                    background: transparent;
                    border: none;
                    width: 36px;
                    height: 36px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    color: white;
                }

                .nav-button:hover {
                    background: rgba(255,255,255,0.1);
                }

                .save-button {
                    background: transparent;
                    border: none;
                    width: 36px;
                    height: 36px;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                }

                .save-button.saved {
                    color: #4caf50;
                }

                .response-counter {
                    font-size: 12px;
                    min-width: 60px;
                    text-align: center;
                }
            `}</style>

            {/* RESPONSE AREA */}
            <div className="response-container" ref={containerRef}></div>

            {/* CONTROLS */}
            <div className="text-input-container">
                {/* Previous */}
                <button
                    className="nav-button"
                    disabled={currentResponseIndex <= 0}
                    onClick={() => handleIndexChange(currentResponseIndex - 1)}
                >
                    ◀
                </button>

                {responseCounter && (
                    <span className="response-counter">{responseCounter}</span>
                )}

                {/* Save */}
                <button
                    className={`save-button ${isSaved() ? "saved" : ""}`}
                    onClick={save}
                >
                    💾
                </button>

                {/* Input */}
                <input
                    ref={inputRef}
                    type="text"
                    placeholder="Type a message..."
                    onKeyDown={handleKey}
                />

                {/* Next */}
                <button
                    className="nav-button"
                    disabled={currentResponseIndex >= responses.length - 1}
                    onClick={() => handleIndexChange(currentResponseIndex + 1)}
                >
                    ▶
                </button>
            </div>
        </div>
    );
}
