import { startWar } from "./war-background";

export const PRESETS = [
      { id: "nebula", name: "Neon Nebula", bg: "#070812", color: "#38bdf8", accent2: "#a855f7", points: 10, maxDistance: 20, spacing: 15, showDots: true },
      { id: "crimson", name: "Cyber Crimson", bg: "#0c0608", color: "#f43f5e", accent2: "#fbbf24", points: 11, maxDistance: 21, spacing: 15, showDots: true },
      { id: "emerald", name: "Aurora Mint", bg: "#050e0c", color: "#10b981", accent2: "#38bdf8", points: 11, maxDistance: 22, spacing: 16, showDots: true },
      { id: "solar", name: "Solar Gold", bg: "#0c0905", color: "#f59e0b", accent2: "#fde047", points: 9, maxDistance: 20, spacing: 16, showDots: true },
      { id: "synth", name: "Synthwave", bg: "#0f0618", color: "#e879f9", accent2: "#22d3ee", points: 12, maxDistance: 21, spacing: 15, showDots: true },
      { id: "arctic", name: "Arctic Light", bg: "#f4f7fb", color: "#2563eb", accent2: "#7c3aed", points: 10, maxDistance: 20, spacing: 16, showDots: true },
      { id: "robo-war", name: "Robo vs Human War", bg: "#04080c", color: "#22d3ee", accent2: "#f59e0b", points: 10, maxDistance: 20, spacing: 15, showDots: true }
    ];
export function startCosmos(root,preset,showPlanets){
 if (preset.id === "robo-war") return startWar(root);
 const state={...preset,showPlanets,mouseControls:true}
 const pointer={x:-1000,y:-1000}
 function move(e){const b=root.getBoundingClientRect();pointer.x=e.clientX-b.left;pointer.y=e.clientY-b.top}
 const el=id=>root.querySelector("."+id)
 let fallbackNodes=[],fallbackRaf,planetRaf
 const resizers=[],draw=[]
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches
    function hexToRgb(hex) {
      const clean = hex.replace("#", "");
      const num = parseInt(clean, 16);
      return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
    }

    function initFallback() {
      
      
      const canvas = el("fallback-canvas");
      canvas.style.display = "block";
      const ctx = canvas.getContext("2d");

      function resize() {
        canvas.width = root.clientWidth;
        canvas.height = root.clientHeight;
        const count = Math.min(100, Math.max(30, state.points * 5));
        fallbackNodes = Array.from({ length: count }, () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5
        }));
      }

      if (fallbackRaf) cancelAnimationFrame(fallbackRaf);
      resize();
      resizers.push(resize);

      function frame() {
        ctx.fillStyle = state.bg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const c1 = hexToRgb(state.color);
        const c2 = hexToRgb(state.accent2);
        const maxDist = state.maxDistance * 7.6;

        for (let i = 0; i < fallbackNodes.length; i++) {
          const n = fallbackNodes[i];
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > canvas.width) n.vx *= -1;
          if (n.y < 0 || n.y > canvas.height) n.vy *= -1;

          if (state.mouseControls) {
            const dxm = pointer.x - n.x;
            const dym = pointer.y - n.y;
            const dm = Math.hypot(dxm, dym);
            if (dm < 150 && dm > 1) {
              n.x -= (dxm / dm) * 0.35;
              n.y -= (dym / dm) * 0.35;
            }
          }

          for (let j = i + 1; j < fallbackNodes.length; j++) {
            const m = fallbackNodes[j];
            const dist = Math.hypot(n.x - m.x, n.y - m.y);
            if (dist < maxDist) {
              const alpha = (1 - dist / maxDist) * 0.55;
              const grad = ctx.createLinearGradient(n.x, n.y, m.x, m.y);
              grad.addColorStop(0, `rgba(${c1.r},${c1.g},${c1.b},${alpha.toFixed(3)})`);
              grad.addColorStop(1, `rgba(${c2.r},${c2.g},${c2.b},${alpha.toFixed(3)})`);
              ctx.strokeStyle = grad;
              ctx.lineWidth = 1.1;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }

          if (state.showDots) {
            const col = i % 2 === 0 ? c1 : c2;
            ctx.fillStyle = `rgba(${col.r},${col.g},${col.b},0.9)`;
            ctx.beginPath();
            ctx.arc(n.x, n.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        if(!reduced) fallbackRaf = requestAnimationFrame(frame);
      }

      draw.push(frame);
    }

    function initPlanets() {
      const canvas = el("planets-canvas");
      const ctx = canvas.getContext("2d");
      let w = 0, h = 0;

      const planets = [
        { rx: 0.16, ry: 0.28, r: 50, ring: true, ringTilt: -0.32, speed: 0.0005, drift: 10, depth: 26, phase: 0.4, tone: "primary" },
        { rx: 0.78, ry: 0.22, r: 30, ring: false, ringTilt: 0, speed: 0.0008, drift: 14, depth: 18, phase: 2.1, tone: "accent" },
        { rx: 0.24, ry: 0.76, r: 22, ring: false, ringTilt: 0, speed: 0.001, drift: 9, depth: 14, phase: 3.7, tone: "coral" },
        { rx: 0.68, ry: 0.72, r: 64, ring: true, ringTilt: 0.26, speed: 0.0004, drift: 12, depth: 30, phase: 1.2, tone: "accent" },
        { rx: 0.46, ry: 0.14, r: 14, ring: false, ringTilt: 0, speed: 0.0012, drift: 7, depth: 10, phase: 4.5, tone: "gold" }
      ];

      const stars = Array.from({ length: 64 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: Math.random() * 1.5 + 0.5,
        a: Math.random() * 0.55 + 0.2,
        s: Math.random() * 0.0016 + 0.0006,
        p: Math.random() * Math.PI * 2,
        tint: Math.random()
      }));

      let smoothX = 0, smoothY = 0;

      function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
        w = root.clientWidth;
        h = root.clientHeight;
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      resize();
      resizers.push(resize);

      function getTone(tone) {
        const c1 = hexToRgb(state.color);
        const c2 = hexToRgb(state.accent2);
        if (tone === "primary") return { hi: c1, mid: c2 };
        if (tone === "accent") return { hi: c2, mid: c1 };
        if (tone === "coral") return { hi: { r: 244, g: 114, b: 182 }, mid: c2 };
        return { hi: { r: 251, g: 191, b: 36 }, mid: { r: 244, g: 63, b: 94 } };
      }

      function drawPlanet(x, y, r, hasRing, ringTilt, tone) {
        const { hi, mid } = getTone(tone);
        const bg = hexToRgb(state.bg);
        ctx.save();
        ctx.translate(x, y);

        // Outer atmospheric glow halo
        const halo = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 2.1);
        halo.addColorStop(0, `rgba(${hi.r},${hi.g},${hi.b},0.28)`);
        halo.addColorStop(1, `rgba(${mid.r},${mid.g},${mid.b},0)`);
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
        ctx.fill();

        if (hasRing) {
          ctx.save();
          ctx.rotate(ringTilt);
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.72, r * 0.38, 0, Math.PI, Math.PI * 2);
          ctx.strokeStyle = `rgba(${hi.r},${hi.g},${hi.b},0.35)`;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.restore();
        }

        // Rich multi-stop planet sphere
        const grad = ctx.createRadialGradient(-r * 0.35, -r * 0.38, r * 0.08, 0, 0, r);
        grad.addColorStop(0, `rgba(255,255,255,0.92)`);
        grad.addColorStop(0.22, `rgba(${hi.r},${hi.g},${hi.b},0.95)`);
        grad.addColorStop(0.68, `rgba(${mid.r},${mid.g},${mid.b},0.88)`);
        grad.addColorStop(1, `rgba(${bg.r},${bg.g},${bg.b},0.98)`);

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        // Subtle crater / band highlights
        ctx.strokeStyle = `rgba(255,255,255,0.22)`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(r * 0.24, r * 0.16, r * 0.18, 0, Math.PI * 2);
        ctx.stroke();

        // Bright ring front arc
        if (hasRing) {
          ctx.save();
          ctx.rotate(ringTilt);
          const rGrad = ctx.createLinearGradient(-r * 1.7, 0, r * 1.7, 0);
          rGrad.addColorStop(0, `rgba(${hi.r},${hi.g},${hi.b},0.15)`);
          rGrad.addColorStop(0.5, `rgba(${hi.r},${hi.g},${hi.b},0.85)`);
          rGrad.addColorStop(1, `rgba(${mid.r},${mid.g},${mid.b},0.75)`);
          ctx.beginPath();
          ctx.ellipse(0, 0, r * 1.72, r * 0.38, 0, 0, Math.PI);
          ctx.strokeStyle = rGrad;
          ctx.lineWidth = 2.6;
          ctx.stroke();
          ctx.restore();
        }

        ctx.restore();
      }

      function render(now) {
        ctx.clearRect(0, 0, w, h);

        if (state.showPlanets) {
          const nx = pointer.x > -999 ? (pointer.x / Math.max(1, w) - 0.5) : 0;
          const ny = pointer.y > -999 ? (pointer.y / Math.max(1, h) - 0.5) : 0;
          smoothX += (nx - smoothX) * 0.06;
          smoothY += (ny - smoothY) * 0.06;

          const c1 = hexToRgb(state.color);
          const c2 = hexToRgb(state.accent2);

          for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            const tw = 0.45 + 0.55 * Math.sin(now * s.s + s.p);
            const col = s.tint < 0.35 ? c1 : (s.tint < 0.7 ? c2 : { r: 255, g: 255, b: 255 });
            ctx.fillStyle = `rgba(${col.r},${col.g},${col.b},${(s.a * tw).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(s.x * w - smoothX * 10, s.y * h - smoothY * 10, s.r, 0, Math.PI * 2);
            ctx.fill();
          }

          const scrollShift = (-root.getBoundingClientRect().top) * 0.08;
          for (let i = 0; i < planets.length; i++) {
            const p = planets[i];
            const ox = Math.cos(now * p.speed + p.phase) * p.drift;
            const oy = Math.sin(now * p.speed * 1.15 + p.phase) * p.drift;
            const px = p.rx * w + ox - smoothX * p.depth;
            const py = p.ry * h + oy - smoothY * p.depth - (scrollShift * (p.depth / 26));
            drawPlanet(px, py, p.r, p.ring, p.ringTilt, p.tone);
          }
        }

        if(!reduced) planetRaf = requestAnimationFrame(render);
      }

      draw.push(render);
    }


 initFallback()
 if(showPlanets)initPlanets()
 function stop(){cancelAnimationFrame(fallbackRaf);cancelAnimationFrame(planetRaf)}
 let visible=false
 function refresh(){stop();if(visible)draw.forEach(fn=>fn(performance.now()))}
 const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()})
 const ro=new ResizeObserver(()=>{resizers.forEach(fn=>fn());refresh()})
 io.observe(root);ro.observe(root)
 window.addEventListener("pointermove",move)
 return ()=>{stop();io.disconnect();ro.disconnect();window.removeEventListener("pointermove",move)}
}
