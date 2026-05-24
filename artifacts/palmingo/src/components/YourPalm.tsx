import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { getProgress, palmStage, type Progress } from "@/lib/progress";

/* ── Realistic beach + palm SVG scene ─────────────────────── */
function BeachScene({ stage }: { stage: number }) {
  const trunkH = 82 + stage * 18;
  const frondCount = Math.max(3, Math.min(9, 3 + stage));
  const frondAngles = Array.from({ length: frondCount }, (_, i) => -95 + (190 * (i + 0.5)) / frondCount);
  const coconuts = Math.max(0, stage - 2);
  const palmX = 148;
  const palmBaseY = 196;
  const palmTopY = palmBaseY - trunkH;

  return (
    <svg viewBox="0 0 300 224" className="w-full h-full" style={{ borderRadius: 14 }}>
      <defs>
        <linearGradient id="bp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#90c8f0" />
          <stop offset="55%" stopColor="#d4ecf7" />
          <stop offset="100%" stopColor="#fef5dc" />
        </linearGradient>
        <linearGradient id="bp-ocean" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1565a8" />
          <stop offset="60%" stopColor="#0d4b82" />
          <stop offset="100%" stopColor="#0a3a65" />
        </linearGradient>
        <linearGradient id="bp-sand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f7d98a" />
          <stop offset="100%" stopColor="#e8c05a" />
        </linearGradient>
        <linearGradient id="bp-trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#4a2f14" />
          <stop offset="45%" stopColor="#7d4f2a" />
          <stop offset="100%" stopColor="#5a3518" />
        </linearGradient>
        <linearGradient id="bp-frond-a" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#217a3e" />
          <stop offset="100%" stopColor="#3daf5a" />
        </linearGradient>
        <linearGradient id="bp-frond-b" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#1e6b36" />
          <stop offset="100%" stopColor="#4ec96a" />
        </linearGradient>
        <radialGradient id="bp-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff9c4" stopOpacity="0.95" />
          <stop offset="70%" stopColor="#ffe082" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ffe082" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bp-wave" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgba(255,255,255,0.75)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
        <filter id="bp-soft" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.5" />
        </filter>
      </defs>

      {/* Sky */}
      <rect x="0" y="0" width="300" height="224" fill="url(#bp-sky)" />

      {/* Sun */}
      <circle cx="50" cy="36" r="30" fill="url(#bp-sun)" />
      <circle cx="50" cy="36" r="13" fill="#FFE082" opacity="0.95" />
      <circle cx="50" cy="36" r="8.5" fill="#FFF176" />

      {/* Distant clouds */}
      <g opacity="0.55">
        <ellipse cx="220" cy="32" rx="28" ry="10" fill="white" />
        <ellipse cx="238" cy="26" rx="18" ry="12" fill="white" />
        <ellipse cx="204" cy="28" rx="16" ry="9" fill="white" />
      </g>
      <g opacity="0.4">
        <ellipse cx="100" cy="45" rx="22" ry="8" fill="white" />
        <ellipse cx="116" cy="40" rx="14" ry="9" fill="white" />
        <ellipse cx="87" cy="42" rx="12" ry="7" fill="white" />
      </g>

      {/* Horizon haze */}
      <ellipse cx="150" cy="116" rx="155" ry="7" fill="rgba(210,235,248,0.38)" />

      {/* Ocean */}
      <rect x="0" y="116" width="300" height="50" fill="url(#bp-ocean)" />

      {/* Ocean light shimmer */}
      {[
        {x1:22,y1:126,x2:95,y2:126},{x1:115,y1:132,x2:180,y2:132},
        {x1:35,y1:138,x2:90,y2:138},{x1:200,y1:125,x2:265,y2:125},
      ].map((ln, i) => (
        <motion.line key={i}
          x1={ln.x1} y1={ln.y1} x2={ln.x2} y2={ln.y2}
          stroke="rgba(255,255,255,0.22)" strokeWidth="1.4" strokeLinecap="round"
          animate={{ opacity: [0.15, 0.5, 0.15], x1: [ln.x1, ln.x1+8, ln.x1] }}
          transition={{ duration: 2.2 + i*0.5, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {/* Wave */}
      <motion.path
        d="M0 116 Q 38 110, 76 116 Q 114 122, 152 116 Q 190 110, 228 116 Q 264 122, 300 116 L300 123 Q 262 129, 224 123 Q 186 117, 148 123 Q 110 129, 72 123 Q 36 117, 0 123 Z"
        fill="url(#bp-wave)"
        animate={{ d: [
          "M0 116 Q 38 110, 76 116 Q 114 122, 152 116 Q 190 110, 228 116 Q 264 122, 300 116 L300 123 Q 262 129, 224 123 Q 186 117, 148 123 Q 110 129, 72 123 Q 36 117, 0 123 Z",
          "M0 118 Q 38 112, 76 118 Q 114 124, 152 118 Q 190 112, 228 118 Q 264 124, 300 118 L300 125 Q 262 131, 224 125 Q 186 119, 148 125 Q 110 131, 72 125 Q 36 119, 0 125 Z",
        ]}}
        transition={{ duration: 2.6, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
      />

      {/* Sandy beach */}
      <path d="M0 158 Q 70 148, 155 156 Q 225 162, 300 153 L300 224 L0 224 Z" fill="url(#bp-sand)" />

      {/* Sand ripple marks */}
      <path d="M14 173 Q 65 170, 120 173" stroke="rgba(180,135,50,0.28)" strokeWidth="0.9" fill="none" />
      <path d="M25 182 Q 85 179, 145 182" stroke="rgba(180,135,50,0.22)" strokeWidth="0.9" fill="none" />
      <path d="M8 192 Q 55 189, 100 192" stroke="rgba(180,135,50,0.18)" strokeWidth="0.9" fill="none" />

      {/* Pebbles */}
      {[{cx:48,cy:180,rx:4.5,ry:2.5},{cx:82,cy:188,rx:3.5,ry:2},{cx:65,cy:198,rx:5.5,ry:3},{cx:30,cy:205,rx:3,ry:1.8}].map((p,i)=>(
        <ellipse key={i} {...p} fill="rgba(180,148,85,0.45)" />
      ))}

      {/* Palm shadow */}
      <ellipse cx={palmX-12} cy={palmBaseY+9} rx={24} ry={5.5} fill="rgba(0,0,0,0.11)" filter="url(#bp-soft)" />

      {/* Palm trunk — elegantly curved */}
      <motion.path
        d={`M${palmX-5} ${palmBaseY} C ${palmX-10} ${palmBaseY - trunkH*0.38}, ${palmX+16} ${palmBaseY - trunkH*0.66}, ${palmX+8} ${palmTopY}`}
        stroke="url(#bp-trunk)" strokeWidth={9 + stage * 0.65} strokeLinecap="round" fill="none"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: "easeOut" }}
      />
      {/* Trunk notch marks */}
      {[0.18, 0.35, 0.52, 0.68, 0.83].map((t, i) => {
        const bx = palmX - 5 + 13 * t;
        const by = palmBaseY - trunkH * t;
        return (
          <motion.line key={i}
            x1={bx-4} y1={by+1} x2={bx+5} y2={by-1}
            stroke="rgba(0,0,0,0.18)" strokeWidth="1.6" strokeLinecap="round"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 + i * 0.07 }}
          />
        );
      })}

      {/* Fronds */}
      {stage > 0 && frondAngles.map((angle, i) => {
        const isLeft = angle < -8;
        const gradId = isLeft ? "bp-frond-a" : "bp-frond-b";
        return (
          <motion.g key={i} style={{ transformOrigin: `${palmX+8}px ${palmTopY}px` }}>
            {/* Main frond stem */}
            <motion.path
              d={`M${palmX+8} ${palmTopY} Q${palmX+8+38} ${palmTopY-20}, ${palmX+8+78} ${palmTopY+6}`}
              stroke={`url(#${gradId})`} strokeWidth={2.8 + stage * 0.28} strokeLinecap="round" fill="none"
              style={{ transformOrigin: `${palmX+8}px ${palmTopY}px`, rotate: `${angle}deg` }}
              initial={{ pathLength: 0, opacity: 0, scale: 0.3 }}
              animate={{ pathLength: 1, opacity: 0.93, scale: 1 }}
              transition={{ delay: 0.45 + i * 0.065, type: "spring", stiffness: 130, damping: 15 }}
            />
            {/* Leaflet pairs */}
            {[0.22, 0.42, 0.62, 0.78].map((p, j) => {
              const fx = palmX+8 + 78 * p;
              const fy = palmTopY + 6*p - 20*(1-p);
              return (
                <motion.g key={j}
                  style={{ transformOrigin: `${palmX+8}px ${palmTopY}px`, rotate: `${angle}deg` }}>
                  <motion.path
                    d={`M${fx} ${fy} Q${fx+9} ${fy-8}, ${fx+17} ${fy-3}`}
                    stroke={`url(#${gradId})`} strokeWidth={1.4} strokeLinecap="round" fill="none"
                    initial={{ opacity: 0 }} animate={{ opacity: 0.75 }}
                    transition={{ delay: 0.95 + i * 0.065 + j * 0.04 }}
                  />
                  <motion.path
                    d={`M${fx} ${fy} Q${fx+8} ${fy+5}, ${fx+15} ${fy+2}`}
                    stroke={`url(#${gradId})`} strokeWidth={1.2} strokeLinecap="round" fill="none"
                    initial={{ opacity: 0 }} animate={{ opacity: 0.55 }}
                    transition={{ delay: 1.0 + i * 0.065 + j * 0.04 }}
                  />
                </motion.g>
              );
            })}
          </motion.g>
        );
      })}

      {/* Coconuts */}
      {Array.from({ length: coconuts }).map((_, i) => (
        <motion.circle key={i}
          cx={palmX+8 + (i - coconuts/2) * 10} cy={palmTopY + 7} r={5}
          fill="#4e2c0e"
          initial={{ scale: 0 }} animate={{ scale: 1 }}
          transition={{ delay: 1.2 + i * 0.1, type: "spring", stiffness: 220 }}
        />
      ))}

      {/* Seed state only */}
      {stage === 0 && (
        <motion.ellipse cx={palmX} cy={palmBaseY + 3} rx={11} ry={6.5} fill="#7d4f2a"
          animate={{ scaleY: [1, 1.12, 1] }} transition={{ duration: 2.5, repeat: Infinity }}
        />
      )}
    </svg>
  );
}

/* ═══════════════════════════════════════════════════════════ */
export function YourPalm({ compact = false }: { compact?: boolean }) {
  const [p, setP] = useState<Progress>(() => getProgress());
  useEffect(() => {
    const onUpd = () => setP(getProgress());
    window.addEventListener("palmingo:progress", onUpd);
    return () => window.removeEventListener("palmingo:progress", onUpd);
  }, []);

  const stage = palmStage(p.xp);
  const toNext = 50 - (p.xp % 50);
  const progressPct = ((p.xp % 50) / 50) * 100;
  const stageNames = ["Seed 🌱", "Sprout 🌿", "Sapling 🌴", "Young Palm 🌴", "Growing 🌴", "Lush 🌴✨", "Majestic 🌴🏆"];

  return (
    <div className="glass-strong rounded-3xl p-4 md:p-5 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute -top-10 -right-8 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-25"
        style={{ background: "oklch(0.75 0.14 170)" }} />

      {/* Header */}
      <div className="flex items-start justify-between gap-3 relative mb-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Your Palm</div>
          <div className="font-display font-semibold text-base mt-0.5">{stageNames[Math.min(stage, stageNames.length - 1)]}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{p.xp} XP · {toNext} to next stage</div>
        </div>
        <div className="text-right">
          <motion.div
            className="text-2xl font-display font-bold text-gradient"
            animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2.5, repeat: Infinity }}
          >🔥 {p.streak}</motion.div>
          <div className="text-[10px] uppercase tracking-widest text-muted-foreground">day streak</div>
        </div>
      </div>

      {/* Beach scene */}
      <div className={`relative rounded-2xl overflow-hidden ${compact ? "h-40" : "h-52 md:h-56"}`}>
        <BeachScene stage={stage} />
      </div>

      {/* XP Progress bar */}
      <div className="mt-3 relative">
        <div className="flex justify-between text-[10px] text-muted-foreground mb-1.5">
          <span>Stage {stage + 1} of {stageNames.length}</span>
          <span>{Math.round(progressPct)}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "oklch(0.9 0.01 200 / 0.35)" }}>
          <motion.div
            className="h-full rounded-full gradient-primary"
            initial={{ width: 0 }} animate={{ width: `${progressPct}%` }}
            transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1] }}
          />
        </div>
      </div>
    </div>
  );
}
