import { useState, useEffect, useRef, memo } from "react";

// ─── The TPStreams iframe — memo ensures it never remounts ─────────────────
const Player = memo(function Player() {
  useEffect(() => {
    console.log("✅ Player MOUNTED");
    return () => console.warn("🚨 Player UNMOUNTED — DRM session will reset!");
  }, []);

  return (
    <div style={{ paddingTop: "56.25%", position: "relative", background: "#000", borderRadius: 8 }}>
      <iframe
        src="https://app.tpstreams.com/embed/5dcuuu/uxynyuP7hfJ/?access_token=60ca2c64-0c9c-4e43-ae7d-49528edee8bf"
        style={{ border: 0, position: "absolute", top: 0, left: 0, height: "100%", width: "100%" }}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        frameBorder="0"
        title="TPStream Video Player"
      />
    </div>
  );
});

// ─── BROKEN TorchLight — uses mix-blend-mode (what Educosys likely has) ────
function TorchLightBroken() {
  const ringRef = useRef(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    const ring = ringRef.current;
    const overlay = overlayRef.current;
    const move = (e) => {
      ring.style.cssText = `
        position:fixed;pointer-events:none;z-index:9999;
        width:300px;height:300px;border-radius:50%;
        left:${e.clientX - 150}px;top:${e.clientY - 150}px;
        background:radial-gradient(circle,rgba(255,255,255,0.1) 0%,transparent 70%);
        mix-blend-mode:screen;
      `;
      overlay.style.cssText = `
        position:fixed;pointer-events:none;z-index:9998;inset:0;
        background:radial-gradient(600px circle at ${e.clientX}px ${e.clientY}px,rgba(29,78,216,0.1),transparent 80%);
        mix-blend-mode:screen;
      `;
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <>
      <div ref={ringRef} id="torch-ring" />
      <div ref={overlayRef} id="torch-overlay" />
    </>
  );
}

// ─── FIXED TorchLight — no mix-blend-mode, no backdrop-filter ──────────────
function TorchLightFixed() {
  const ringRef = useRef(null);
  const overlayRef = useRef(null);

  useEffect(() => {
    const ring = ringRef.current;
    const overlay = overlayRef.current;
    const move = (e) => {
      // ✅ Same visual effect but using opacity only — safe for DRM
      ring.style.cssText = `
        position:fixed;pointer-events:none;z-index:9999;
        width:300px;height:300px;border-radius:50%;
        left:${e.clientX - 150}px;top:${e.clientY - 150}px;
        background:radial-gradient(circle,rgba(100,130,255,0.12) 0%,transparent 70%);
        opacity:1;
      `;
      overlay.style.cssText = `
        position:fixed;pointer-events:none;z-index:9998;inset:0;
        background:radial-gradient(600px circle at ${e.clientX}px ${e.clientY}px,rgba(29,78,216,0.07),transparent 80%);
        opacity:1;
      `;
      // ✅ NO mix-blend-mode
      // ✅ NO backdrop-filter
      // ✅ NO filter
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);

  return (
    <>
      <div ref={ringRef} />
      <div ref={overlayRef} />
    </>
  );
}

// ─── Scenarios ─────────────────────────────────────────────────────────────
const SCENARIOS = [
  {
    id: "alone",
    label: "🎬 Player Alone",
    color: "#16a34a",
    expected: "🔒 DRM Blocks Recording",
    description: "Baseline — just the player, no other components.",
  },
  {
    id: "torch_broken",
    label: "❌ + TorchLight (broken)",
    color: "#dc2626",
    expected: "⚠️ Recording WORKS (DRM broken)",
    description: "TorchLight with mix-blend-mode: screen — this flattens GPU layers and defeats DRM.",
  },
  {
    id: "torch_fixed",
    label: "✅ + TorchLight (fixed)",
    color: "#0284c7",
    expected: "🔒 DRM Blocks Recording",
    description: "TorchLight without mix-blend-mode — same visual, DRM stays intact.",
  },
  {
    id: "button",
    label: "➕ + Plain Button",
    color: "#7c3aed",
    expected: "🔒 DRM Blocks Recording",
    description: "A plain button outside the player — should NOT affect DRM.",
  },
];

// ─── Main App ──────────────────────────────────────────────────────────────
export default function DRMTest() {
  const [scenario, setScenario] = useState("alone");
  const current = SCENARIOS.find(s => s.id === scenario);

  return (
    <div style={{ fontFamily: "system-ui,sans-serif", minHeight: "100vh", background: "#0f172a", color: "#e2e8f0", padding: 24 }}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>

        {/* Title */}
        <h2 style={{ margin: "0 0 4px", fontSize: 20 }}>🔐 DRM Recording Reproduction Test</h2>
        <p style={{ margin: "0 0 20px", color: "#64748b", fontSize: 13 }}>
          Reproduces the Educosys issue: DRM blocks recording when player is alone, but not when TorchLight is present.
          Open DevTools console to watch mount/unmount events.
        </p>

        {/* Scenario tabs */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
          {SCENARIOS.map(s => (
            <button key={s.id} onClick={() => setScenario(s.id)} style={{
              padding: "8px 14px", border: "none", borderRadius: 8, cursor: "pointer",
              fontWeight: 600, fontSize: 13,
              background: scenario === s.id ? s.color : "#1e293b",
              color: scenario === s.id ? "#fff" : "#64748b",
              outline: scenario === s.id ? `2px solid ${s.color}` : "2px solid transparent",
              outlineOffset: 2,
            }}>
              {s.label}
            </button>
          ))}
        </div>

        {/* Scenario status bar */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "10px 16px", borderRadius: 8, marginBottom: 16,
          background: "#1e293b", border: `1px solid ${current.color}44`,
          gap: 16, flexWrap: "wrap"
        }}>
          <span style={{ fontSize: 13, color: "#94a3b8" }}>{current.description}</span>
          <span style={{
            padding: "4px 14px", borderRadius: 20, fontWeight: 700, fontSize: 12,
            background: `${current.color}22`, color: current.color, border: `1px solid ${current.color}55`,
            whiteSpace: "nowrap"
          }}>
            {current.expected}
          </span>
        </div>

        {/* Player */}
        <div style={{ marginBottom: 16 }}>
          <Player />
        </div>

        {/* Extra button for button scenario */}
        {scenario === "button" && (
          <div style={{ marginBottom: 16 }}>
            <button style={{
              padding: "10px 24px", background: "#7c3aed", color: "white",
              border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 600
            }}>
              I am just a plain button — I should NOT affect DRM
            </button>
          </div>
        )}

        {/* Code diff */}
        <div style={{ background: "#020617", borderRadius: 10, padding: 20, border: "1px solid #1e293b", fontSize: 12, fontFamily: "monospace" }}>
          <div style={{ color: "#475569", marginBottom: 12, fontFamily: "system-ui", fontSize: 13, fontWeight: 600 }}>
            🔍 Root Cause — What breaks DRM output protection:
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div>
              <div style={{ color: "#f87171", marginBottom: 6 }}>❌ BROKEN (current Educosys code)</div>
              <div style={{ background: "#1e0a0a", padding: 12, borderRadius: 6, lineHeight: 2 }}>
                <div><span style={{ color: "#f472b6" }}>ring</span>.style.<span style={{ color: "#fb923c" }}>mixBlendMode</span> = <span style={{ color: "#86efac" }}>'screen'</span>;</div>
                <div><span style={{ color: "#f472b6" }}>overlay</span>.style.<span style={{ color: "#fb923c" }}>mixBlendMode</span> = <span style={{ color: "#86efac" }}>'screen'</span>;</div>
                <div style={{ color: "#475569", marginTop: 8 }}>// Forces GPU layer flatten</div>
                <div style={{ color: "#475569" }}>// Merges protected video surface</div>
                <div style={{ color: "#475569" }}>// macOS capture block defeated</div>
              </div>
            </div>
            <div>
              <div style={{ color: "#4ade80", marginBottom: 6 }}>✅ FIXED (remove blend mode)</div>
              <div style={{ background: "#0a1e0a", padding: 12, borderRadius: 6, lineHeight: 2 }}>
                <div><span style={{ color: "#f472b6" }}>ring</span>.style.<span style={{ color: "#86efac" }}>opacity</span> = <span style={{ color: "#86efac" }}>'1'</span>;</div>
                <div><span style={{ color: "#f472b6" }}>overlay</span>.style.<span style={{ color: "#86efac" }}>opacity</span> = <span style={{ color: "#86efac" }}>'1'</span>;</div>
                <div style={{ color: "#475569", marginTop: 8 }}>// No layer flattening</div>
                <div style={{ color: "#475569" }}>// GPU compositor keeps video</div>
                <div style={{ color: "#475569" }}>// in protected surface ✅</div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 16, color: "#475569", fontFamily: "system-ui", fontSize: 12, lineHeight: 1.8 }}>
            <strong style={{ color: "#94a3b8" }}>How to verify:</strong> Run this in DevTools console on Educosys page:
            <br />
            <code style={{ color: "#f472b6" }}>
              {`const el = document.getElementById('torch-overlay'); `}
              {`const s = window.getComputedStyle(el); `}
              {`console.log('mixBlendMode:', s.mixBlendMode);`}
            </code>
          </div>
        </div>

      </div>

      {/* Overlays */}
      {scenario === "torch_broken" && <TorchLightBroken />}
      {scenario === "torch_fixed" && <TorchLightFixed />}
    </div>
  );
}
