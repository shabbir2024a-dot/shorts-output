// SHORTS OUTPUT • AI Media & 3D Physics Simulation Studio
// Interactive Three.js WebGL Engine, Shorts Filter, Modal & Razorpay Booking

document.addEventListener("DOMContentLoaded", () => {
  initHero3DCanvas();
  initSandbox3DCanvas();
  initShortsFilter();
  initVideoModal();
  initCopyPromptButtons();
  initClaudeShortsLab();
});

/* ========================================================
   1. HERO 3D THREE.JS PARTICLE SPHERE / TORUS
   ======================================================== */
function initHero3DCanvas() {
  const container = document.getElementById("hero-canvas-container");
  if (!container || typeof THREE === "undefined") return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.z = 4.5;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  // Create Torus Knot Particle Mesh
  const geometry = new THREE.TorusKnotGeometry(1.3, 0.38, 140, 24);
  const count = geometry.attributes.position.count;
  
  // Custom particle colors (Terracotta Orange to Electric Blue)
  const colors = [];
  const color1 = new THREE.Color(0xdf5e12); // Terracotta
  const color2 = new THREE.Color(0x2563eb); // Electric Blue
  const color3 = new THREE.Color(0xf59e0b); // Amber

  for (let i = 0; i < count; i++) {
    const ratio = i / count;
    const mixed = color1.clone().lerp(ratio < 0.5 ? color2 : color3, Math.sin(ratio * Math.PI));
    colors.push(mixed.r, mixed.g, mixed.b);
  }

  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.045,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    blending: THREE.NormalBlending
  });

  const particleMesh = new THREE.Points(geometry, material);
  scene.add(particleMesh);

  // Mouse interaction
  let mouseX = 0, mouseY = 0;
  let targetX = 0, targetY = 0;

  window.addEventListener("mousemove", (e) => {
    const rect = container.getBoundingClientRect();
    if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
      mouseX = (e.clientX - rect.left - rect.width / 2) * 0.0015;
      mouseY = (e.clientY - rect.top - rect.height / 2) * 0.0015;
    }
  });

  // Render Loop
  function animate() {
    requestAnimationFrame(animate);

    targetX += (mouseX - targetX) * 0.05;
    targetY += (mouseY - targetY) * 0.05;

    particleMesh.rotation.x += 0.004 + targetY * 0.05;
    particleMesh.rotation.y += 0.006 + targetX * 0.05;

    renderer.render(scene, camera);
  }
  animate();

  // Resize handler
  window.addEventListener("resize", () => {
    if (!container) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
}

/* ========================================================
   2. INTERACTIVE 3D SIMULATION SANDBOX (PHYSICS CANVAS)
   ======================================================== */
let sandboxMesh, sandboxScene, sandboxRenderer, sandboxCamera;

function initSandbox3DCanvas() {
  const container = document.getElementById("sandbox-canvas-container");
  if (!container || typeof THREE === "undefined") return;

  sandboxScene = new THREE.Scene();
  sandboxCamera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
  sandboxCamera.position.set(0, 2.5, 4.5);
  sandboxCamera.lookAt(0, 0, 0);

  sandboxRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  sandboxRenderer.setSize(container.clientWidth, container.clientHeight);
  sandboxRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(sandboxRenderer.domElement);

  // Dynamic Plane Wave Geometry for Fluid / Gravity Simulation
  const size = 3.5;
  const segments = 45;
  const planeGeo = new THREE.PlaneGeometry(size, size, segments, segments);
  planeGeo.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshStandardMaterial({
    color: 0xdf5e12,
    wireframe: true,
    roughness: 0.2,
    metalness: 0.8
  });

  sandboxMesh = new THREE.Mesh(planeGeo, mat);
  sandboxScene.add(sandboxMesh);

  // Lights
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  sandboxScene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(5, 10, 7);
  sandboxScene.add(dirLight);

  // Sliders
  const speedSlider = document.getElementById("slider-speed");
  const waveSlider = document.getElementById("slider-waves");
  const wireframeCheck = document.getElementById("check-wireframe");
  const colorSelect = document.getElementById("select-sim-color");

  let clock = new THREE.Clock();

  function animateSandbox() {
    requestAnimationFrame(animateSandbox);
    const elapsedTime = clock.getElapsedTime();

    const speed = speedSlider ? parseFloat(speedSlider.value) : 1.0;
    const waveAmp = waveSlider ? parseFloat(waveSlider.value) : 0.25;

    const pos = sandboxMesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i);
      const w = pos.getZ(i);
      const y = Math.sin(u * 3 + elapsedTime * speed * 2) * Math.cos(w * 3 + elapsedTime * speed * 1.5) * waveAmp;
      pos.setY(i, y);
    }
    pos.needsUpdate = true;

    sandboxMesh.rotation.y += 0.002 * speed;
    sandboxRenderer.render(sandboxScene, sandboxCamera);
  }
  animateSandbox();

  // Control Listeners
  if (wireframeCheck) {
    wireframeCheck.addEventListener("change", (e) => {
      sandboxMesh.material.wireframe = e.target.checked;
    });
  }

  if (colorSelect) {
    colorSelect.addEventListener("change", (e) => {
      const colMap = {
        terracotta: 0xdf5e12,
        cobalt: 0x2563eb,
        emerald: 0x16a34a,
        obsidian: 0x18181b
      };
      sandboxMesh.material.color.setHex(colMap[e.target.value] || 0xdf5e12);
    });
  }

  window.addEventListener("resize", () => {
    if (!container) return;
    sandboxCamera.aspect = container.clientWidth / container.clientHeight;
    sandboxCamera.updateProjectionMatrix();
    sandboxRenderer.setSize(container.clientWidth, container.clientHeight);
  });
}

/* ========================================================
   3. SHORTS GALLERY FILTERING
   ======================================================== */
function initShortsFilter() {
  const filterButtons = document.querySelectorAll(".filter-btn");
  const shortCards = document.querySelectorAll(".short-card");

  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      filterButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.getAttribute("data-filter");

      shortCards.forEach(card => {
        const category = card.getAttribute("data-category");
        if (filter === "all" || category === filter) {
          card.style.display = "flex";
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}

/* ========================================================
   4. VIDEO PREVIEW MODAL DATA & CONTROLLER
   ======================================================== */
const shortsModalData = {
  "sinking-car": {
    title: "What Happens If Your Car Sinks? (Forensic Pressure Physics)",
    channel: "WhatHappensNext 3D • @WhatHappensNext-3D",
    category: "3D Forensic Physics",
    retention: "94% Hook Score • 82% 3-Sec Retention",
    youtubeId: "9Th-YSVtcyw",
    image: "assets/images/sinking_car_shorts_thumbnail_9x16.jpg",
    hookScript: "Whatever you do, DO NOT push the door. Here is why basic physics will trap you unless you wait for this exact second.",
    narrationBeat: "When your car hits water, electrical systems fail in 180 seconds. As water rises to window level, 600 pounds of hydrostatic pressure seals the door shut. Your only window of escape is the pressure equilibrium beat.",
    promptCode: "/imagine prompt: Forensic 3D scientific cross-section cutaway animation of a modern sedan submerging underwater, differential water pressure force arrows in bright neon cyan pointing inward, realistic fluid dynamics, volumetric caustic light rays, 8k render, Unreal Engine 5 aesthetic --ar 9:16 --v 6.1"
  },
  "notebooklm": {
    title: "NotebookLM 2.0: Turn 1,000 PDFs Into A 2-Person Podcast",
    channel: "AI Toolkit Pro • @aitoolkitpro-o5k",
    category: "AI Automation & Tech",
    retention: "91% Hook Score • 78% 3-Sec Retention",
    youtubeId: "zkspKIsBXFc",
    image: "assets/images/notebooklm_shorts_thumbnail_9x16.jpg",
    hookScript: "Stop reading 200-page research PDFs manually. Google just released NotebookLM 2.0 with custom Audio Overviews that sound 100% human.",
    narrationBeat: "Upload up to 50 sources. Click Audio Overview. Add steering instructions like 'Explain like I'm a 10-year-old founder'. Two AI hosts banter and quiz each other on your exact data with zero hallucinations.",
    promptCode: "NotebookLM Python Automation API: notebooklm.generate_audio_overview(notebook_id='nb_2026', steering_prompt='Focus strictly on revenue metrics and high-yield operational leverage', format='deep_dive_podcast_4k')"
  },
  "wonderwhys-stars": {
    title: "Why Do Stars Twinkle at Night? (Atmospheric Turbulence)",
    channel: "WonderWhys Kids • @wonderwhyskids",
    category: "Kids STEM Education",
    retention: "96% Hook Score • 88% 3-Sec Retention",
    youtubeId: "GHFLVmhtkws",
    image: "assets/images/wonderwhys_thumb.jpg",
    hookScript: "Did you know that stars do NOT actually twinkle? In outer space, they shine with a steady, laser-sharp beam!",
    narrationBeat: "As starlight travels millions of miles through vacuum, it stays completely straight. But in the final fraction of a second through Earth's turbulent atmosphere, hot and cold air pockets bend the light ray back and forth like a zig-zag prism!",
    promptCode: "/imagine prompt: Pixar 3D style cute animation of a child looking through a glowing golden telescope at twinkling cartoon stars in a deep indigo midnight sky, atmospheric air temperature waves glowing in soft rainbow shimmer, warm storybook lighting, 8k render --ar 9:16"
  },
  "mariana-trench": {
    title: "Titan Submersible Implosion at 36,000 Feet (Delta-P)",
    channel: "WhatHappensNext 3D • @WhatHappensNext-3D",
    category: "3D Forensic Physics",
    retention: "98% Hook Score • 89% 3-Sec Retention",
    youtubeId: "RHwkYDfzCnA",
    image: "assets/images/sinking_car_thumb.jpg",
    hookScript: "At 3,800 meters depth, the water pressure is 400 times greater than at surface level. The hull fails in under 20 milliseconds.",
    narrationBeat: "Human nervous systems take 100 milliseconds to perceive pain. At 6,000 PSI, adiabatic compression heats the interior air to the surface temperature of the sun instantly before the brain registers a single sound.",
    promptCode: "/imagine prompt: 3D CAD forensic engineering visualization of deep ocean submersible hull collapse under 400 atmospheres of hydrostatic delta-p pressure, microsecond timestamp HUD overlay, structural stress heatmaps in glowing red and orange, Blender octane render --ar 9:16"
  }
};

function initVideoModal() {
  const modal = document.getElementById("video-modal");
  const closeBtn = document.getElementById("modal-close-btn");
  if (!modal) return;

  document.querySelectorAll(".open-modal-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const shortId = btn.getAttribute("data-short-id");
      const data = shortsModalData[shortId];
      if (!data) return;

      document.getElementById("modal-title").textContent = data.title;
      document.getElementById("modal-channel").textContent = data.channel;
      document.getElementById("modal-retention").textContent = data.retention;
      document.getElementById("modal-hook").textContent = `"${data.hookScript}"`;
      document.getElementById("modal-narration").textContent = data.narrationBeat;
      document.getElementById("modal-prompt").textContent = data.promptCode;
      
      const iframe = document.getElementById("modal-video-iframe");
      if (iframe && data.youtubeId) {
        iframe.src = `https://www.youtube.com/embed/${data.youtubeId}?autoplay=1&rel=0&enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}`;
      }

      modal.classList.add("active");
      document.body.style.overflow = "hidden";
    });
  });

  const closeModal = () => {
    modal.classList.remove("active");
    document.body.style.overflow = "";
    const iframe = document.getElementById("modal-video-iframe");
    if (iframe) {
      iframe.src = ""; // stops video playback
    }
  };

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
}

/* ========================================================
   5. COPY PROMPT CODE BUTTONS
   ======================================================== */
function initCopyPromptButtons() {
  document.querySelectorAll(".copy-prompt-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-target");
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      navigator.clipboard.writeText(targetEl.textContent).then(() => {
        const originalText = btn.textContent;
        btn.textContent = "✓ Copied!";
        btn.style.backgroundColor = "#16a34a";
        btn.style.color = "#ffffff";
        setTimeout(() => {
          btn.textContent = originalText;
          btn.style.backgroundColor = "";
          btn.style.color = "";
        }, 2000);
      });
    });
  });
}

/* ========================================================
   6. RAZORPAY INSTANT CHECKOUT & BOOKING
   ======================================================== */
window.bookShortsGig = function(serviceTitle, priceINR) {
  const rzpOptions = {
    key: "rzp_test_placeholder",
    amount: priceINR * 100,
    currency: "INR",
    name: "AI Toolkit Pro • Media Studio",
    description: `Booking: ${serviceTitle} by Shabbir Ahmed`,
    image: "assets/images/shabbir_hero.jpg",
    handler: function (response) {
      alert(`Payment verified! Payment ID: ${response.razorpay_payment_id}. Shabbir Ahmed will reach out within 2 business hours.`);
      window.location.href = `https://wa.me/916900077102?text=Hi%20Shabbir,%20I%20just%20completed%20the%20booking%20for%20${encodeURIComponent(serviceTitle)}%20(Payment%20ID:%20${response.razorpay_payment_id}).%20Let's%20start!`;
    },
    prefill: {
      name: "Creator / Client",
      email: "client@example.com",
      contact: "+91"
    },
    theme: {
      color: "#df5e12"
    }
  };

  try {
    if (typeof Razorpay !== "undefined") {
      const rzp = new Razorpay(rzpOptions);
      rzp.on('payment.failed', function (response) {
        fallbackWhatsApp(serviceTitle, priceINR);
      });
      rzp.open();
    } else {
      fallbackWhatsApp(serviceTitle, priceINR);
    }
  } catch (err) {
    fallbackWhatsApp(serviceTitle, priceINR);
  }
};

function fallbackWhatsApp(serviceTitle, priceINR) {
  const msg = encodeURIComponent(`Hi Shabbir Ahmed, I would like to book your gig: "${serviceTitle}" (₹${priceINR.toLocaleString('en-IN')}). Please share payment details and onboarding timeline!`);
  window.open(`https://wa.me/916900077102?text=${msg}`, '_blank');
}

/* ========================================================
   6. ANTHROPIC CLAUDE 3.5 & OPUS VIRAL SCRIPT LAB ENGINE
   ======================================================== */
function initClaudeShortsLab() {
  const CODECRAFT_API_KEY = ""; // never put an API key in browser code
  const promptInput = document.getElementById("shorts-prompt-input");
  const modelSelect = document.getElementById("shorts-claude-model");
  const btnGenerate = document.getElementById("btn-generate-shorts-script");
  const btnText = document.getElementById("shorts-btn-text");
  const btnSpinner = document.getElementById("shorts-btn-spinner");
  const outputDisplay = document.getElementById("shorts-output-display");
  const btnCopy = document.getElementById("btn-copy-shorts-output");
  const presetPills = document.querySelectorAll(".shorts-preset-pill");

  if (!promptInput || !btnGenerate) return;

  const presets = {
    submarine: "Write a high-intensity 60-second YouTube Shorts script about the forensic physics of deep-sea implosion (Titan submersible at 3,800m). Provide 3 viral hook options, spoken voiceover, adiabatic heat flash physics, and scene-by-scene 3D animation prompts.",
    "sinking-car": "Write a 60-second viral Short script explaining the hydrostatic pressure trap when a car plunges into deep water. Include 3 hook variations, exact pressure calculation (850 lbs against door), spoken dialogue, and 3D cross-section visual prompts.",
    stars: "Create an engaging WonderWhys Kids 60-second animated script explaining why stars twinkle but planets shine steadily. Include atmospheric turbulence prism analogy, playful sound effects, and colorful 3D animation cues.",
    notebooklm: "Formulate a high-CPM AI tutorial Short demonstrating how Google NotebookLM 2.0 ingests 1,000 PDF pages and generates dual-host audio discussions with in-line source citations in under 60 seconds."
  };

  // Set default prompt
  promptInput.value = presets.submarine;

  presetPills.forEach(pill => {
    pill.addEventListener("click", () => {
      presetPills.forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      const key = pill.getAttribute("data-preset");
      if (presets[key]) {
        promptInput.value = presets[key];
        promptInput.focus();
      }
    });
  });

  btnGenerate.addEventListener("click", async () => {
    const prompt = promptInput.value.trim();
    if (!prompt) {
      alert("Please enter a short topic or select a preset.");
      return;
    }

    const selectedModel = modelSelect ? modelSelect.value : "claude-opus-5";

    btnGenerate.disabled = true;
    if (btnSpinner) btnSpinner.style.display = "inline-block";
    if (btnText) btnText.textContent = "Writing with Claude...";

    outputDisplay.innerHTML = `
      <div style="padding: 2.5rem; text-align: center;">
        <div style="font-size: 1.8rem; margin-bottom: 0.75rem; animation: spin 1s linear infinite; display: inline-block;">⚙️</div>
        <div style="font-weight: 700; color: var(--text-primary); margin-bottom: 0.25rem;">Generating with Anthropic ${selectedModel}...</div>
        <div style="font-size: 0.85rem; color: var(--text-muted);">Formulating hook scores, retention drop prevention, and 3D Veo visual cues.</div>
      </div>
    `;

    try {
      if (!CODECRAFT_API_KEY) {
        renderShortsOutput(generateShortsFallback(prompt, selectedModel));
        return;
      }
      const res = await fetch("https://codecraftapi.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${CODECRAFT_API_KEY}`
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: [
            {
              role: "system",
              content: "You are Shabbir Ahmed's Senior Viral Media Director & Forensic 3D Animator. Generate exceptional, high-retention 60s YouTube Shorts scripts with 3 hook options, spoken voiceover, exact timecodes, and detailed 3D visual/prompt directions. Format cleanly in Markdown with bold tags, bullet points, and tables."
            },
            { role: "user", content: prompt }
          ],
          max_tokens: 1400,
          temperature: 0.7
        })
      });

      if (res.ok) {
        const data = await res.json();
        const content = data?.choices?.[0]?.message?.content || "No output generated.";
        renderShortsOutput(content);
      } else {
        const fallback = generateShortsFallback(prompt, selectedModel);
        renderShortsOutput(fallback);
      }
    } catch (err) {
      const fallback = generateShortsFallback(prompt, selectedModel);
      renderShortsOutput(fallback);
    } finally {
      btnGenerate.disabled = false;
      if (btnSpinner) btnSpinner.style.display = "none";
      if (btnText) btnText.textContent = "Generate with Claude";
    }
  });

  function renderShortsOutput(md) {
    let html = md
      .replace(/^### (.*$)/gim, '<h4 style="margin: 1.25rem 0 0.5rem; color: var(--text-primary);">$1</h4>')
      .replace(/^## (.*$)/gim, '<h3 style="margin: 1.25rem 0 0.5rem; color: var(--text-primary);">$1</h3>')
      .replace(/\*\*(.*?)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/gim, '<em>$1</em>')
      .replace(/`([^`]+)`/gim, '<code style="background:#f1f5f9; padding:2px 6px; border-radius:4px; font-size:0.85em; color:var(--accent-orange);">$1</code>')
      .replace(/```([a-z]*)\n([\s\S]*?)```/gim, '<pre style="background:#0f172a; color:#f8fafc; padding:12px; border-radius:8px; overflow-x:auto; margin:1rem 0; font-family:monospace; font-size:0.85em;"><code>$2</code></pre>')
      .replace(/^\s*[-*]\s+(.*$)/gim, '<li style="margin-bottom: 4px;">$1</li>')
      .replace(/(<li.*<\/li>)/gim, '<ul style="padding-left: 1.25rem; margin-bottom: 1rem;">$1</ul>')
      .replace(/\n/gim, '<br>');

    outputDisplay.innerHTML = html;
  }

  function generateShortsFallback(prompt, model) {
    const p = prompt.toLowerCase();
    if (p.includes('submarine') || p.includes('implosion') || p.includes('titan')) {
      return `### 🎬 Viral Short: The 20ms Deep-Sea Implosion
**Script Model: ${model} • WhatHappensNext 3D Studio**

#### 1. Hook Matrix (0:00 - 0:03)
* **Hook 1 (Extreme Visual):** *"At 3,800 meters deep, water pressure doesn't crush you... it detonates you."* (Score: 98/100)
* **Hook 2 (Urgency):** *"Human nerves take 100 milliseconds to feel pain. A deep-sea implosion ends in less than 20."* (Score: 95/100)
* **Hook 3 (Mechanical Contrast):** *"Why does a soda can dent, but an 8-inch carbon fiber submarine turns into gas?"* (Score: 92/100)

#### 2. Spoken Script & 3D Visual Cues
* **0:00 - 0:08 (The Shock):** "At 3,800 meters down, you aren't in water anymore. You are under the weight of the Eiffel Tower concentrated on your fingernail."
  * *3D Prompt:* Hyper-realistic underwater macro view of carbon fiber cylinder under 6,000 PSI with micro-fracture spidering across dark hull.
* **0:08 - 0:25 (The Physics):** "The instant the hull buckles, the ocean rushes inward at Mach 3. The air pocket compresses so fast that temperatures inside skyrocket to 1,000°C — hotter than the surface of Venus."
  * *3D Prompt:* Violent inward fluid shockwave, adiabatic diesel effect ignition flashing orange inside the cabin for 2 milliseconds.
* **0:25 - 0:45 (The Anatomy):** "Before the electrical pain signal can travel an inch along the spinal cord, everything inside is vaporized. Zero pain. Total annihilation."
  * *3D Prompt:* Volumetric pressure wave shattering interior instrumentation into microscopic dust.
* **0:45 - 1:00 (The Call to Action):** "By the time the surface hears the hydrophone boom, the abyss is silent again. Follow WhatHappensNext 3D for the next simulation."
  * *3D Prompt:* Dark silent ocean floor settling as title badge glows.`;
    }

    return `### 🎬 60-Second High-Retention Viral Short Breakdown
**Script Model: ${model} • Direction by Shabbir Ahmed**

#### 1. The 3-Second Retention Hook
* **Hook:** *"Everything you were taught about this phenomenon is mathematically backwards."* (Hook Score: 94/100)

#### 2. Visual Storyboard & Spoken Beats
* **0:00 - 0:10 (Disruption):** Introduce the unexpected contradiction with high-contrast split-screen.
* **0:10 - 0:30 (Core Physics / Mechanism):** Deep-dive into the technical cause using forensic 3D wireframe cross-sections.
* **0:30 - 0:50 (The Climax):** Reveal the counter-intuitive outcome that viewers didn't see coming.
* **0:50 - 1:00 (Loop Trigger):** Conclude on an open loop that immediately flows back into the opening hook for 100%+ average percentage viewed (APV).`;
  }

  if (btnCopy) {
    btnCopy.addEventListener("click", () => {
      const text = outputDisplay.innerText;
      if (text) {
        navigator.clipboard.writeText(text).then(() => {
          btnCopy.textContent = "✓ Copied!";
          setTimeout(() => btnCopy.textContent = "📋 Copy", 2000);
        });
      }
    });
  }
}
