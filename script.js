/* ---------------- ELEMENT SELECTION ---------------- */
const cards = document.querySelectorAll(".card");
const output = document.getElementById("output");
const status = document.getElementById("systemStatus");
const boot = document.getElementById("boot");
const system = document.getElementById("system");
const tempoSlider = document.getElementById("tempo");
const tempoProgress = document.getElementById("tempo-progress");
const body = document.body;
const trashBin = document.getElementById("trash-bin");

/* Calibration Dials */
const dials = document.querySelectorAll(".dial input");

/* Hidden Mantras */
const mantras = {
  hover: document.querySelector(".mantra.hover"),
  idle: document.querySelector(".mantra.idle"),
  experiment: document.querySelector(".mantra.experiment"),
  tempo: document.querySelector(".mantra.tempo")
};

/* ---------------- PARTICLE BACKGROUND ---------------- */
const canvas = document.getElementById("field");
const ctx = canvas.getContext("2d");
let particles = [];
const particleCount = 160;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Initialize particles
for (let i = 0; i < particleCount; i++) {
  particles.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    vx: (Math.random() - 0.5) * 0.6,
    vy: (Math.random() - 0.5) * 0.6,
    r: Math.random() * 1.8 + 0.5,
    color: "rgba(255,255,255,0.25)"
  });
}

/* ---------------- PARTICLE DRAW ---------------- */
function drawParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;

    // Bounce off walls
    if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

    // Magnet effect to trash bin
    const rect = trashBin.getBoundingClientRect();
    const dx = (rect.left + rect.width/2) - p.x;
    const dy = (rect.top + rect.height/2) - p.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if(dist < 150){
      p.vx += dx * 0.0015;
      p.vy += dy * 0.0015;
    }

    // Draw particle
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
  });

  requestAnimationFrame(drawParticles);
}
drawParticles();

/* ---------------- BOOT SEQUENCE ---------------- */
function completeBoot() {
  boot.style.opacity = 0;
  setTimeout(() => boot.style.display = "none", 800);
  system.style.opacity = 1;
  body.classList.remove("booting");
}

function startBoot() {
  completeBoot();
  document.removeEventListener("keydown", startBoot);
  document.removeEventListener("mousemove", startBoot);
}

document.addEventListener("keydown", startBoot);
document.addEventListener("mousemove", startBoot);

/* ---------------- CARD INTERACTIONS ---------------- */
const cardData = {
  witness: {
    text: "Observe exactly what appears; no assumptions.",
    mantra: mantras.hover
  },
  system: {
    text: "Identify the rules, logic, and structure behind the work.",
    mantra: mantras.tempo
  },
  assumption: {
    text: "What does this assume about the viewer or context?",
    mantra: mantras.idle
  },
  experiment: {
    text: "Pick one small change to test immediately.",
    mantra: mantras.experiment
  }
};

// Particle burst on card click
function burstParticles(x, y, color) {
  for (let i = 0; i < 12; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 4,
      vy: (Math.random() - 0.5) * 4,
      r: Math.random() * 2 + 1,
      color: color
    });
  }
}

cards.forEach(card => {
  card.addEventListener("click", () => {
    // Remove active state
    cards.forEach(c => c.classList.remove("active"));
    card.classList.add("active");

    const mode = card.dataset.mode;
    output.textContent = cardData[mode].text;
    status.textContent = mode;

    Object.values(mantras).forEach(m => m.classList.remove("active"));
    cardData[mode].mantra.classList.add("active");

    const rect = card.getBoundingClientRect();
    burstParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, "rgba(255,255,255,0.7)");
  });

  // Hover scatter effect
  card.addEventListener("mouseover", () => {
    const rotateAmt = (Math.random() - 0.5) * 10;
    const translateX = (Math.random() - 0.5) * 8;
    const translateY = (Math.random() - 0.5) * 8;
    card.style.transform = `rotate(${rotateAmt}deg) translate(${translateX}px, ${translateY}px)`;
    setTimeout(() => card.style.transform = "", 200);
  });
});

/* ---------------- STUDIO RHYTHM ---------------- */
tempoSlider.addEventListener("input", () => {
  const value = tempoSlider.value;
  tempoProgress.style.width = value + "%";
  tempoProgress.style.background = value < 50 ? "var(--accent-alt)" : "var(--accent)";

  // Particle speed change
  const speedFactor = value < 50 ? 1.5 : 0.6;
  particles.forEach(p => {
    p.vx *= speedFactor;
    p.vy *= speedFactor;
  });

  // Reveal tempo mantra
  mantras.tempo.textContent = "Fast. Then Slow.";
  mantras.tempo.className = `mantra tempo ${value<50?'fast':'slow'} active`;
});

/* ---------------- CALIBRATION DIALS ---------------- */
dials.forEach(dial => {
  let axisLabel = dial.parentNode.querySelector(".dial-value");
  if(!axisLabel){
    axisLabel = document.createElement("span");
    axisLabel.className = "dial-value";
    dial.parentNode.appendChild(axisLabel);
  }
  axisLabel.textContent = dial.value;

  dial.addEventListener("input", () => {
    axisLabel.textContent = dial.value;
  });
});

/* ---------------- HIDDEN MANTRAS ---------------- */
let idleTime = 0;
setInterval(() => {
  idleTime++;
  if(idleTime >= 15){
    mantras.idle.classList.add("reveal");
  }
}, 1000);
document.addEventListener("mousemove", () => idleTime = 0);

/* ---------------- PARTICLE INTERACTION ---------------- */
document.addEventListener("mousemove", e => {
  particles.forEach(p => {
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if(dist < 100){
      p.vx += dx * 0.0005;
      p.vy += dy * 0.0005;
    }
  });
});

/* ---------------- TEXT FLICKER EFFECT ---------------- */
setInterval(() => {
  if(Math.random() > 0.85){
    const activeCard = document.querySelector(".card.active");
    if(activeCard) activeCard.style.opacity = 0.6 + Math.random() * 0.2;
  }
}, 120);

/* ---------------- HIDDEN MANTRA GLOW ---------------- */
Object.values(mantras).forEach(m => {
  m.addEventListener("mouseover", () => m.style.opacity = "0.7");
  m.addEventListener("mouseleave", () => m.style.opacity = "");
});

/* ---------------- TRASH BIN INTERACTION ---------------- */
// Automatically remove particles near bin
function cleanParticles() {
  const rect = trashBin.getBoundingClientRect();
  particles = particles.filter(p => {
    const dx = (rect.left + rect.width/2) - p.x;
    const dy = (rect.top + rect.height/2) - p.y;
    return Math.sqrt(dx*dx + dy*dy) > 50;
  });
}
setInterval(cleanParticles, 100);

// Click bin to clear all
trashBin.addEventListener("click", () => {
  particles = [];
});
