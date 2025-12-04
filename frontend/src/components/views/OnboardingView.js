import React, { useRef, useEffect, useState } from "react";

/**
 * OnboardingView (React)
 *
 * Props:
 *  - onComplete: () => void
 *  - onClose: () => void
 *
 * Notes:
 *  - Recreates the animated gradient using <canvas>.
 *  - Inline CSS is used (inside a <style> tag).
 *  - Saves custom prompt to localStorage on completion.
 */

export function OnboardingView({ onComplete = () => {}, onClose = () => {} }) {
  const canvasRef = useRef(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [contextText, setContextText] = useState("");
  const animationRef = useRef(null);
  const transitionRef = useRef({
    isTransitioning: false,
    previousColorScheme: null,
    transitionStartTime: 0,
    transitionDuration: 800,
  });

  const colorSchemes = [
    // Slide 1
    [
      [25, 25, 35],
      [20, 20, 30],
      [30, 25, 40],
      [15, 15, 25],
      [35, 30, 45],
      [10, 10, 20],
    ],
    // Slide 2
    [
      [20, 25, 35],
      [15, 20, 30],
      [25, 30, 40],
      [10, 15, 25],
      [30, 35, 45],
      [5, 10, 20],
    ],
    // Slide 3
    [
      [25, 25, 25],
      [20, 20, 20],
      [30, 30, 30],
      [15, 15, 15],
      [35, 35, 35],
      [10, 10, 10],
    ],
    // Slide 4
    [
      [20, 30, 25],
      [15, 25, 20],
      [25, 35, 30],
      [10, 20, 15],
      [30, 40, 35],
      [5, 15, 10],
    ],
    // Slide 5
    [
      [30, 25, 20],
      [25, 20, 15],
      [35, 30, 25],
      [20, 15, 10],
      [40, 35, 30],
      [15, 10, 5],
    ],
  ];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let start = null;

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function interpolateColorSchemes(scheme1, scheme2, progress) {
      return scheme1.map((color1, index) => {
        const color2 = scheme2[index];
        return [
          color1[0] + (color2[0] - color1[0]) * progress,
          color1[1] + (color2[1] - color1[1]) * progress,
          color1[2] + (color2[2] - color1[2]) * progress,
        ];
      });
    }

    function drawGradient(timestamp) {
      if (!ctx || !canvas) return;
      const width = canvas.width;
      const height = canvas.height;

      let colors = colorSchemes[currentSlide];

      if (transitionRef.current.isTransitioning && transitionRef.current.previousColorScheme) {
        const elapsed = timestamp - transitionRef.current.transitionStartTime;
        const progress = Math.min(elapsed / transitionRef.current.transitionDuration, 1);
        const eased = easeInOutCubic(progress);
        colors = interpolateColorSchemes(transitionRef.current.previousColorScheme, colorSchemes[currentSlide], eased);
        if (progress >= 1) {
          transitionRef.current.isTransitioning = false;
          transitionRef.current.previousColorScheme = null;
        }
      }

      const time = timestamp * 0.0005;
      const flowX = Math.sin(time * 0.7) * width * 0.3;
      const flowY = Math.cos(time * 0.5) * height * 0.2;

      const gradient = ctx.createLinearGradient(flowX, flowY, width + flowX * 0.5, height + flowY * 0.5);
      colors.forEach((color, index) => {
        const offset = index / (colors.length - 1);
        const wave = Math.sin(time + index * 0.3) * 0.05;
        const r = Math.max(0, Math.min(255, color[0] + wave * 5));
        const g = Math.max(0, Math.min(255, color[1] + wave * 5));
        const b = Math.max(0, Math.min(255, color[2] + wave * 5));
        gradient.addColorStop(offset, `rgb(${r}, ${g}, ${b})`);
      });

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      const centerX = width * 0.5 + Math.sin(time * 0.3) * width * 0.15;
      const centerY = height * 0.5 + Math.cos(time * 0.4) * height * 0.1;
      const radius = Math.max(width, height) * 0.8;

      const radialGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
      radialGradient.addColorStop(0, `rgba(${colors[0][0] + 10}, ${colors[0][1] + 10}, ${colors[0][2] + 10}, 0.1)`);
      radialGradient.addColorStop(0.5, `rgba(${colors[2][0]}, ${colors[2][1]}, ${colors[2][2]}, 0.05)`);
      radialGradient.addColorStop(1, `rgba(${colors[colors.length - 1][0]}, ${colors[colors.length - 1][1]}, ${colors[colors.length - 1][2]}, 0.03)`);

      ctx.globalCompositeOperation = "overlay";
      ctx.fillStyle = radialGradient;
      ctx.fillRect(0, 0, width, height);
      ctx.globalCompositeOperation = "source-over";
    }

    function animate(ts) {
      start = start || ts;
      drawGradient(ts);
      animationRef.current = requestAnimationFrame(animate);
    }

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resizeCanvas);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSlide]);

  function startColorTransition(newSlide) {
    transitionRef.current.previousColorScheme = colorSchemes[currentSlide].map((c) => [...c]);
    setCurrentSlide(newSlide);
    transitionRef.current.isTransitioning = true;
    transitionRef.current.transitionStartTime = performance.now();
  }

  function nextSlide() {
    if (currentSlide < 4) {
      startColorTransition(currentSlide + 1);
    } else {
      completeOnboarding();
    }
  }

  function prevSlide() {
    if (currentSlide > 0) {
      startColorTransition(currentSlide - 1);
    }
  }

  function handleContextInput(e) {
    setContextText(e.target.value);
  }

  function completeOnboarding() {
    if (contextText.trim()) {
      localStorage.setItem("customPrompt", contextText.trim());
    }
    localStorage.setItem("onboardingCompleted", "true");
    onComplete();
  }

  function getSlideContent() {
    const slides = [
      {
        icon: "assets/onboarding/welcome.svg",
        title: "Welcome to Cheating Daddy",
        content:
          "Your AI assistant that listens and watches, then provides intelligent suggestions automatically during interviews and meetings.",
      },
      {
        icon: "assets/onboarding/security.svg",
        title: "Completely Private",
        content: "Invisible to screen sharing apps and recording software. Your secret advantage stays completely hidden from others.",
      },
      {
        icon: "assets/onboarding/context.svg",
        title: "Add Your Context",
        content: "Share relevant information to help the AI provide better, more personalized assistance.",
        showTextarea: true,
      },
      {
        icon: "assets/onboarding/customize.svg",
        title: "Additional Features",
        content: "",
        showFeatures: true,
      },
      {
        icon: "assets/onboarding/ready.svg",
        title: "Ready to Go",
        content: "Add your Gemini API key in settings and start getting AI-powered assistance in real-time.",
      },
    ];
    return slides[currentSlide];
  }

  const slide = getSlideContent();

  return (
    <div style={{ display: "block", height: "100%", width: "100%", position: "fixed", top: 0, left: 0, overflow: "hidden" }}>
      <style>{`
        *{ font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; cursor: default; user-select: none; margin:0; padding:0; box-sizing:border-box; }
        .onboarding-container { position:relative; width:100%; height:100%; background: #0a0a0a; overflow:hidden; }
        .gradient-canvas { position:absolute; top:0; left:0; width:100%; height:100%; z-index:0; display:block; }
        .content-wrapper { position:absolute; top:0; left:0; right:0; bottom:60px; z-index:1; display:flex; flex-direction:column; justify-content:center; padding:32px 48px; max-width:500px; color:#e5e5e5; overflow:hidden; }
        .slide-icon { width:48px; height:48px; margin-bottom:16px; opacity:0.9; display:block; }
        .slide-title { font-size:28px; font-weight:600; margin-bottom:12px; color:#ffffff; line-height:1.3; }
        .slide-content { font-size:16px; line-height:1.5; margin-bottom:24px; color:#b8b8b8; font-weight:400; }
        .context-textarea { width:100%; height:100px; padding:16px; border:1px solid rgba(255,255,255,0.1); border-radius:8px; background: rgba(255,255,255,0.05); color:#e5e5e5; font-size:14px; font-family:inherit; resize:vertical; transition:all .2s ease; margin-bottom:24px; }
        .context-textarea::placeholder { color: rgba(255,255,255,0.4); font-size:14px; }
        .context-textarea:focus { outline:none; border-color: rgba(255,255,255,0.2); background: rgba(255,255,255,0.08); }
        .feature-list { max-width:100%; }
        .feature-item { display:flex; align-items:center; margin-bottom:12px; font-size:15px; color:#b8b8b8; }
        .feature-icon { font-size:16px; margin-right:12px; opacity:0.8; }
        .navigation { position:absolute; bottom:0; left:0; right:0; z-index:2; display:flex; align-items:center; justify-content:space-between; padding:16px 24px; background: rgba(0,0,0,0.3); backdrop-filter: blur(10px); border-top: 1px solid rgba(255,255,255,0.05); height:60px; box-sizing:border-box; }
        .nav-button { background: rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.1); color:#e5e5e5; padding:8px 16px; border-radius:6px; font-size:13px; font-weight:500; cursor:pointer; display:flex; align-items:center; justify-content:center; min-width:36px; min-height:36px; }
        .nav-button:hover { background: rgba(255,255,255,0.12); border-color: rgba(255,255,255,0.2); }
        .nav-button:active { transform: scale(0.98); }
        .nav-button:disabled { opacity:0.4; cursor:not-allowed; }
        .progress-dots { display:flex; gap:12px; align-items:center; }
        .dot { width:8px; height:8px; border-radius:50%; background: rgba(255,255,255,0.2); transition:all .2s ease; cursor:pointer; }
        .dot:hover{ background: rgba(255,255,255,0.4); }
        .dot.active{ background: rgba(255,255,255,0.8); transform:scale(1.2); }
      `}</style>

      <div className="onboarding-container">
        <canvas className="gradient-canvas" ref={canvasRef} />

        <div className="content-wrapper">
          <img className="slide-icon" src={slide.icon} alt={`${slide.title} icon`} />
          <div className="slide-title">{slide.title}</div>
          <div className="slide-content">{slide.content}</div>

          {slide.showTextarea ? (
            <textarea
              className="context-textarea"
              placeholder="Paste your resume, job description, or any relevant context here..."
              value={contextText}
              onChange={(e) => handleContextInput(e)}
            />
          ) : null}

          {slide.showFeatures ? (
            <div className="feature-list">
              <div className="feature-item"><span className="feature-icon">🎨</span>Customize AI behavior and responses</div>
              <div className="feature-item"><span className="feature-icon">📚</span>Review conversation history</div>
              <div className="feature-item"><span className="feature-icon">🔧</span>Adjust capture settings and intervals</div>
            </div>
          ) : null}
        </div>

        <div className="navigation">
          <button className="nav-button" onClick={prevSlide} disabled={currentSlide === 0} aria-disabled={currentSlide === 0}>
            <svg width="16px" height="16px" strokeWidth="2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M15 6L9 12L15 18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </button>

          <div className="progress-dots">
            {[0,1,2,3,4].map((index) => (
              <div key={index} className={`dot ${index === currentSlide ? "active" : ""}`} onClick={() => { if (index !== currentSlide) startColorTransition(index); }} />
            ))}
          </div>

          <button className="nav-button" onClick={nextSlide}>
            {currentSlide === 4 ? "Get Started" : (
              <svg width="16px" height="16px" strokeWidth="2" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 6L15 12L9 18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"></path>
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default OnboardingView;
