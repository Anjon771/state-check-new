// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  const turn = (k, a, y) => $(k).setAttribute("transform", `rotate(${a} 0 ${y})`);
  const walk = (k, a) => { turn(k + "l", a, -124); turn(k + "r", -a, -124); turn(k + "a", -a, -216); turn(k + "b", a, -216); };
  // Out and back three times, then the key is inside
  function scene(p) {
    const P = [[0, 300], [0.05, 300], [0.17, 500], [0.24, 500], [0.35, 300], [0.41, 300], [0.5, 520], [0.55, 520], [0.67, 300], [0.72, 300], [0.77, 400], [0.8, 400], [0.88, 150], [1, 150]]; let i = 0; while (i < P.length - 2 && p >= P[i + 1][0]) i++;
    const t = Math.min(1, (p - P[i][0]) / (P[i + 1][0] - P[i][0])), dx = P[i + 1][1] - P[i][1], x = P[i][1] + dx * t; let s = dx < 0 ? -1 : 1; if (dx === 0) s = i === 0 || i === 4 || i === 8 || i > 11 ? -1 : 1;
    $("pe").setAttribute("transform", `translate(${x + 40} 520) scale(${s * 0.74} .74)`); walk("w", dx ? Math.sin(p * 190) * 30 : 0); if (!dx && s < 0) turn("wa", -74, -216); if (p > 0.88) { turn("wa", -140, -216); turn("wb", -140, -216); }
    $("bt").textContent = p < 0.12 ? "Locked" : p < 0.3 ? "Was it?" : p < 0.42 ? "It was" : p < 0.6 ? "The iron!" : p < 0.73 ? "It is off" : p < 0.8 ? "Good" : p < 0.88 ? "The key!" : "Hello?"; $("bb").setAttribute("transform", `translate(${Math.min(400, Math.max(30, x - 30))} 170)`);
    let h = ""; if (p > 0.42 && p < 0.6) for (let k = 0; k < 4; k++) h += `<circle cx="${76 + Math.sin(p * 60 + k) * 12}" cy="${290 - ((p * 900 + k * 40) % 160)}" r="${12 + k * 4}" opacity=".8"/>`; $("sm").innerHTML = h; $("ik").style.opacity = p > 0.73 ? 1 : 0;
  }
  const AT = [0, 0.25, 0.5, 0.77]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
