document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const setupOverlay = document.getElementById('setup-overlay');
  const workspace = document.getElementById('workspace');
  
  const inputProblem = document.getElementById('input-problem');
  const btnStartSolve = document.getElementById('btn-start-solve');
  const btnExampleList = document.querySelectorAll('.btn-example-cyber');
  const setupError = document.getElementById('setup-error');
  
  const activeProblemCard = document.getElementById('active-problem-card');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const progressText = document.getElementById('progress-text');
  const btnNewProblem = document.getElementById('btn-new-problem');
  
  const chatMessages = document.getElementById('chat-messages');
  const chatInput = document.getElementById('chat-input');
  const btnSend = document.getElementById('btn-send');
  const btnNudge = document.getElementById('btn-nudge');
  const btnLearnBasics = document.getElementById('btn-learn-basics');

  const aiOrb = document.getElementById('ai-orb');
  const robotStatus = document.getElementById('robot-status');

  // Custom Cursor Elements
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');

  // Giant Core Parallax Elements
  const giantCoreWrapper = document.getElementById('giant-core-wrapper');
  const giantEnergyCore = document.getElementById('giant-energy-core');
  const giantOuterRing = document.getElementById('giant-outer-ring');
  const giantMiddleRing = document.getElementById('giant-middle-ring');
  const giantInnerRing = document.getElementById('giant-inner-ring');

  // Brand Logo (Refresh)
  const brandLogo = document.getElementById('brand-logo');

  // Educational Metrics Elements
  const metricTopic = document.getElementById('metric-topic');
  const metricLevel = document.getElementById('metric-level');
  const metricGap = document.getElementById('metric-gap');

  // Formula Reference Drawer Elements
  const btnFormulas = document.getElementById('btn-formulas');
  const btnCloseFormulas = document.getElementById('btn-close-formulas');
  const formulasDrawer = document.getElementById('formulas-drawer');

  // Sound & Voice Toggle Elements
  const btnToggleSound = document.getElementById('btn-toggle-sound');
  const btnToggleVoice = document.getElementById('btn-toggle-voice');

  // Cognitive Visualizer Canvas
  const visCanvas = document.getElementById('visualizer-canvas');
  const ctx = visCanvas.getContext('2d');

  // State
  let sessionId = null;
  let currentStep = 1;
  let currentProgress = 0;
  let currentTopic = 'physics'; // 'physics', 'math', 'chemistry'
  let ambientHumActive = false;
  let voiceActive = false;

  // Visualizer Animation State
  let animFrameId = null;
  let physBoxOffset = 0; // Animation offset for sliding block
  let chemPulse = 0; // Reaction flash pulse
  let molecules = []; // Chemistry molecules array
  let time = 0; // Global animation time

  // Set initial textarea value to the active example
  const activeExample = document.querySelector('.btn-example-cyber.active');
  if (activeExample) {
    inputProblem.value = activeExample.getAttribute('data-problem');
  }

  // ==========================================
  // CUSTOM CURSOR TRACKING (GPU ACCELERATED)
  // ==========================================
  document.addEventListener('mousemove', (e) => {
    cursorDot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
    cursorRing.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
  });

  // ==========================================
  // CURSOR HOVER & CLICK SOUND EFFECTS
  // ==========================================
  function addCursorHoverListeners() {
    const interactiveElements = document.querySelectorAll('button, a, input, textarea, .btn-example-cyber, .clickable, .btn-close, .chip-assist');
    interactiveElements.forEach(el => {
      if (el.dataset.hasHoverListener) return;
      el.dataset.hasHoverListener = 'true';

      el.addEventListener('mouseenter', () => {
        cursorRing.classList.add('hovering');
        playSound('hover');
      });
      el.addEventListener('mouseleave', () => {
        cursorRing.classList.remove('hovering');
      });
      el.addEventListener('click', () => {
        playSound('click');
      });
    });
  }
  addCursorHoverListeners();

  const observer = new MutationObserver(() => {
    addCursorHoverListeners();
  });
  observer.observe(document.body, { childList: true, subtree: true });

  // ==========================================
  // WEB AUDIO API - SCI-FI SOUND EFFECTS
  // ==========================================
  let audioCtx = null;
  let ambientNodes = []; // [osc1a, osc1b, osc2, osc3, masterGain, filter]

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  function playSound(type) {
    try {
      initAudio();
      if (!audioCtx || audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      const now = audioCtx.currentTime;

      if (type === 'hover') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, now);
        gainNode.gain.setValueAtTime(0.01, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(900, now);
        osc.frequency.exponentialRampToValueAtTime(1800, now + 0.08);
        gainNode.gain.setValueAtTime(0.02, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'powerup') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(80, now);
        osc.frequency.exponentialRampToValueAtTime(650, now + 0.8);
        gainNode.gain.setValueAtTime(0.035, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
        osc.start(now);
        osc.stop(now + 0.85);
      } else if (type === 'transmit') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(1200, now + 0.15);
        gainNode.gain.setValueAtTime(0.012, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
        osc.start(now);
        osc.stop(now + 0.18);
      } else if (type === 'chime') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        gainNode.gain.setValueAtTime(0.018, now);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.4);

        const osc2 = audioCtx.createOscillator();
        const gainNode2 = audioCtx.createGain();
        osc2.connect(gainNode2);
        gainNode2.connect(audioCtx.destination);
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(659.25, now); // E5
        gainNode2.gain.setValueAtTime(0.012, now);
        gainNode2.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
        osc2.start(now);
        osc2.stop(now + 0.5);
      } else if (type === 'victory') {
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        notes.forEach((freq, index) => {
          const vOsc = audioCtx.createOscillator();
          const vGain = audioCtx.createGain();
          vOsc.connect(vGain);
          vGain.connect(audioCtx.destination);
          vOsc.type = 'sine';
          vOsc.frequency.setValueAtTime(freq, now + index * 0.1);
          vGain.gain.setValueAtTime(0.02, now + index * 0.1);
          vGain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.1 + 0.5);
          vOsc.start(now + index * 0.1);
          vOsc.stop(now + index * 0.1 + 0.5);
        });
      }
    } catch (e) {
      console.log('Audio Context not initialized yet: ', e);
    }
  }

  // ==========================================
  // WEB AUDIO FOCUS AMBIENT HUM GENERATOR
  // ==========================================
  function startAmbientHum() {
    try {
      initAudio();
      if (!audioCtx) return;
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }

      const now = audioCtx.currentTime;

      const masterGain = audioCtx.createGain();
      masterGain.connect(audioCtx.destination);
      masterGain.gain.setValueAtTime(0, now);
      masterGain.gain.linearRampToValueAtTime(0.05, now + 2.0);

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(200, now);
      filter.connect(masterGain);

      const osc1a = audioCtx.createOscillator();
      const osc1b = audioCtx.createOscillator();
      osc1a.type = 'sawtooth';
      osc1b.type = 'sawtooth';
      osc1a.frequency.setValueAtTime(110, now);
      osc1b.frequency.setValueAtTime(110.4, now);
      
      const vGain1 = audioCtx.createGain();
      vGain1.gain.setValueAtTime(0.4, now);
      osc1a.connect(vGain1);
      osc1b.connect(vGain1);
      vGain1.connect(filter);

      const osc2 = audioCtx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(164.81, now);
      
      const vGain2 = audioCtx.createGain();
      vGain2.gain.setValueAtTime(0.3, now);
      osc2.connect(vGain2);
      vGain2.connect(filter);

      const osc3 = audioCtx.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(220, now);
      
      const vGain3 = audioCtx.createGain();
      vGain3.gain.setValueAtTime(0.2, now);
      osc3.connect(vGain3);
      vGain3.connect(filter);

      osc1a.start(now);
      osc1b.start(now);
      osc2.start(now);
      osc3.start(now);

      // Save nodes (including filter for cursor reactive sweep)
      ambientNodes = [osc1a, osc1b, osc2, osc3, masterGain, filter];
      ambientHumActive = true;

    } catch (e) {
      console.error('Failed to start ambient hum: ', e);
    }
  }

  function stopAmbientHum() {
    if (ambientNodes.length > 0) {
      const now = audioCtx.currentTime;
      const masterGain = ambientNodes[4];
      
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(masterGain.gain.value, now);
      masterGain.gain.linearRampToValueAtTime(0, now + 1.5);

      setTimeout(() => {
        ambientNodes.slice(0, 4).forEach(node => {
          try { node.stop(); } catch (err) {}
        });
        ambientNodes = [];
      }, 1600);

      ambientHumActive = false;
    }
  }

  btnToggleSound.addEventListener('click', () => {
    playSound('click');
    if (ambientHumActive) {
      stopAmbientHum();
      btnToggleSound.innerHTML = '<span class="icon">🔊</span> AMBIENT HUM: OFF';
      btnToggleSound.classList.remove('active-glow');
    } else {
      startAmbientHum();
      btnToggleSound.innerHTML = '<span class="icon">🔊</span> AMBIENT HUM: ON';
      btnToggleSound.classList.add('active-glow');
    }
  });

  // ==========================================
  // TEXT-TO-SPEECH (VOICE MODE)
  // ==========================================
  btnToggleVoice.addEventListener('click', () => {
    playSound('click');
    voiceActive = !voiceActive;
    if (voiceActive) {
      btnToggleVoice.innerHTML = '<span class="icon">🗣️</span> VOICE: ON';
      btnToggleVoice.classList.add('active-glow');
      speakText("Voice synthesis active. Ready to guide you.");
    } else {
      btnToggleVoice.innerHTML = '<span class="icon">🗣️</span> VOICE: OFF';
      btnToggleVoice.classList.remove('active-glow');
      window.speechSynthesis.cancel();
    }
  });

  function speakText(text) {
    if (!voiceActive) return;
    window.speechSynthesis.cancel();

    // Clean markdown/KaTeX
    const cleanText = text
      .replace(/\$\$[\s\S]*?\$\$/g, '') 
      .replace(/\$[^\$]+\$/g, '')       
      .replace(/\*\*([^*]+)\*\*/g, '$1') 
      .replace(/\*([^*]+)\*/g, '$1')     
      .replace(/`([^`]+)`/g, '$1')       
      .replace(/###/g, '')
      .replace(/####/g, '')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    
    // Choose nice English voice if available
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Google')));
    if (voice) {
      utterance.voice = voice;
    }
    
    window.speechSynthesis.speak(utterance);
  }


  // ==========================================
  // CURSOR-REACTIVE SYNTH FILTER SWEEP
  // ==========================================
  document.addEventListener('mousemove', (e) => {
    if (ambientHumActive && ambientNodes.length >= 6) {
      const filterNode = ambientNodes[5];
      // Map cursor Y position to cutoff frequency (140Hz to 450Hz)
      const cutoff = 140 + (1 - e.clientY / window.innerHeight) * 310;
      filterNode.frequency.setTargetAtTime(cutoff, audioCtx.currentTime, 0.15);
    }
  });


  // ==========================================
  // COGNITIVE VISUALIZER ENGINE (2D CANVAS)
  // ==========================================
  function initMolecules() {
    molecules = [];
    // Methane molecules (grey + 4 white)
    for (let i = 0; i < 3; i++) {
      molecules.push({
        x: Math.random() * 200 + 35,
        y: Math.random() * 80 + 35,
        vx: (Math.random() - 0.5) * 1.2,
        vy: (Math.random() - 0.5) * 1.2,
        type: 'CH4'
      });
    }
    // Oxygen molecules (2 red)
    for (let i = 0; i < 6; i++) {
      molecules.push({
        x: Math.random() * 200 + 35,
        y: Math.random() * 80 + 35,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        type: 'O2'
      });
    }
  }

  function triggerChemistryReaction() {
    chemPulse = 1.0; // Flash effect
    // Convert reactant molecules to product molecules (CO2 and H2O)
    molecules.forEach(m => {
      if (m.type === 'CH4') {
        m.type = 'CO2'; // Turns to Carbon Dioxide
      } else if (m.type === 'O2') {
        m.type = 'H2O'; // Turns to Water
      }
      // Speed up slightly during reaction
      m.vx *= 1.8;
      m.vy *= 1.8;
    });
  }

  function startVisualizerLoop() {
    if (animFrameId) cancelAnimationFrame(animFrameId);
    initMolecules();
    
    function draw() {
      time += 0.02;
      ctx.clearRect(0, 0, visCanvas.width, visCanvas.height);

      const w = visCanvas.width;
      const h = visCanvas.height;

      if (currentTopic === 'physics') {
        // --- PHYSICS VISUALIZER: INCLINE & BLOCK ---
        const angle = 30 * Math.PI / 180;
        const rampStart = { x: 30, y: h - 25 };
        const rampEnd = { x: w - 40, y: 35 };

        // Draw Incline Slope
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.2)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(rampStart.x, rampStart.y);
        ctx.lineTo(rampEnd.x, rampEnd.y);
        ctx.lineTo(rampEnd.x, rampStart.y);
        ctx.closePath();
        ctx.stroke();

        // Draw Ground Line
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.1)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(10, rampStart.y);
        ctx.lineTo(w - 10, rampStart.y);
        ctx.stroke();

        // Draw Angle Label
        ctx.fillStyle = '#64748b';
        ctx.font = '10px JetBrains Mono';
        ctx.fillText('30°', rampStart.x + 35, rampStart.y - 8);

        // Animate block sliding up when solved (Step 4)
        let slide = 0;
        if (currentStep === 4) {
          physBoxOffset += 0.65;
          if (physBoxOffset > 130) physBoxOffset = 0; // Loop sliding
          slide = physBoxOffset;
        } else {
          physBoxOffset = 0;
        }

        // Calculate block position along slope
        const dx = Math.cos(angle) * (50 + slide);
        const dy = Math.sin(angle) * (50 + slide);
        const bx = rampStart.x + dx;
        const by = rampStart.y - dy;

        // Draw Block
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(-angle);
        ctx.fillStyle = 'rgba(168, 85, 247, 0.2)';
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.rect(-15, -15, 30, 30);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Draw Force Vectors (Fade in based on Step)
        if (currentStep >= 1) {
          ctx.lineWidth = 2;

          // 1. Pulling Force (Purple, pointing up-incline)
          ctx.strokeStyle = '#c084fc';
          ctx.fillStyle = '#c084fc';
          drawArrow(bx, by, bx + Math.cos(angle) * 35, by - Math.sin(angle) * 35);
          ctx.font = '9px JetBrains Mono';
          ctx.fillText('F_pull', bx + Math.cos(angle) * 38 - 15, by - Math.sin(angle) * 38 - 5);

          // 2. Gravity Force (White, pointing straight down)
          ctx.strokeStyle = '#f8fafc';
          ctx.fillStyle = '#f8fafc';
          drawArrow(bx, by, bx, by + 35);
          ctx.fillText('mg', bx - 15, by + 45);

          // 3. Normal Force (Cyan, pointing perpendicular)
          if (currentStep >= 2) {
            ctx.strokeStyle = '#818cf8';
            ctx.fillStyle = '#818cf8';
            const nx = bx + Math.sin(angle) * 30;
            const ny = by - Math.cos(angle) * 30;
            drawArrow(bx, by, nx, ny);
            ctx.fillText('N', nx - 3, ny - 6);
          }

          // 4. Friction Force (Red/Peach, pointing down-incline)
          if (currentStep >= 3) {
            ctx.strokeStyle = '#f472b6';
            ctx.fillStyle = '#f472b6';
            const fx = bx - Math.cos(angle) * 25;
            const fy = by + Math.sin(angle) * 25;
            drawArrow(bx, by, fx, fy);
            ctx.fillText('f', fx - 10, fy + 12);
          }
        }

      } else if (currentTopic === 'math') {
        // --- MATH VISUALIZER: LIMIT FUNCTION PLOT ---
        // Draw Axes
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.15)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(15, h / 2 + 30);
        ctx.lineTo(w - 15, h / 2 + 30); // X Axis
        ctx.moveTo(w / 2, 15);
        ctx.lineTo(w / 2, h - 15); // Y Axis
        ctx.stroke();

        // Plot y = (sin(x) - x) / x^3
        // Limit at x->0 is -1/6 (~ -0.167)
        ctx.strokeStyle = '#818cf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        let first = true;
        for (let px = 20; px < w - 20; px++) {
          // Map pixel x to math x (-4 to 4)
          const mx = ((px - w / 2) / (w - 40)) * 8;
          let my = 0;
          if (Math.abs(mx) < 0.05) {
            my = -1/6; // Approximate limit point
          } else {
            my = (Math.sin(mx) - mx) / Math.pow(mx, 3);
          }
          // Map math y to pixel y
          const py = (h / 2 + 30) - (my * 120); // Scale y-axis
          
          if (first) {
            ctx.moveTo(px, py);
            first = false;
          } else {
            ctx.lineTo(px, py);
          }
        }
        ctx.stroke();

        // Draw target point at (0, -1/6)
        const targetY = (h / 2 + 30) - (-1/6 * 120);
        ctx.fillStyle = '#34d399';
        ctx.beginPath();
        ctx.arc(w / 2, targetY, 5, 0, Math.PI * 2);
        ctx.fill();
        // Glowing aura
        ctx.strokeStyle = 'rgba(52, 211, 153, 0.3)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w / 2, targetY, 9 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
        ctx.stroke();

        // Draw Tracer Point sliding along curve based on currentStep
        // Step 1: mx = 3.0, Step 2: mx = 1.5, Step 3: mx = 0.6, Step 4: mx = 0.0
        let targetMx = 3.0;
        if (currentStep === 2) targetMx = 1.6;
        else if (currentStep === 3) targetMx = 0.6;
        else if (currentStep === 4) targetMx = 0.0;

        const tracerX = w / 2 + (targetMx / 8) * (w - 40);
        let tracerMy = 0;
        if (Math.abs(targetMx) < 0.05) {
          tracerMy = -1/6;
        } else {
          tracerMy = (Math.sin(targetMx) - targetMx) / Math.pow(targetMx, 3);
        }
        const tracerY = (h / 2 + 30) - (tracerMy * 120);

        ctx.fillStyle = '#c084fc';
        ctx.beginPath();
        ctx.arc(tracerX, tracerY, 4, 0, Math.PI * 2);
        ctx.fill();

        // HUD Labels
        ctx.fillStyle = '#64748b';
        ctx.font = '9px JetBrains Mono';
        ctx.fillText('L = -1/6', w / 2 + 10, targetY + 3);
        ctx.fillText('x → 0', w / 2 - 35, h - 8);

      } else if (currentTopic === 'chemistry') {
        // --- CHEMISTRY VISUALIZER: GAS REACTION CHAMBER ---
        // Draw Flask Boundary
        ctx.strokeStyle = 'rgba(129, 140, 248, 0.2)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(w/2 - 25, 20);
        ctx.lineTo(w/2 + 25, 20);
        ctx.lineTo(w/2 + 25, 45);
        ctx.lineTo(w - 40, h - 25);
        ctx.lineTo(40, h - 25);
        ctx.lineTo(w/2 - 25, 45);
        ctx.closePath();
        ctx.stroke();

        // Update and Draw Molecules
        molecules.forEach(m => {
          m.x += m.vx;
          m.y += m.vy;

          // Simple wall collisions
          if (m.x < 55 || m.x > w - 55) m.vx *= -1;
          if (m.y < 35 || m.y > h - 35) m.vy *= -1;

          // Draw Molecule
          if (m.type === 'CH4') {
            // Methane (Grey Carbon center, 4 White Hydrogen)
            ctx.fillStyle = '#64748b'; // Carbon
            ctx.beginPath(); ctx.arc(m.x, m.y, 5, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#f8fafc'; // Hydrogen
            for (let j = 0; j < 4; j++) {
              const hx = m.x + Math.cos(time + j * Math.PI/2) * 6;
              const hy = m.y + Math.sin(time + j * Math.PI/2) * 6;
              ctx.beginPath(); ctx.arc(hx, hy, 2.5, 0, Math.PI*2); ctx.fill();
            }
          } else if (m.type === 'O2') {
            // Oxygen (2 Red bonded)
            ctx.fillStyle = '#f472b6'; // Red/Pink Oxygen
            const ox1 = m.x - 3;
            const ox2 = m.x + 3;
            ctx.beginPath(); ctx.arc(ox1, m.y, 4, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(ox2, m.y, 4, 0, Math.PI*2); ctx.fill();
          } else if (m.type === 'CO2') {
            // Carbon Dioxide (Grey Carbon, 2 Red Oxygen)
            ctx.fillStyle = '#64748b'; // Carbon
            ctx.beginPath(); ctx.arc(m.x, m.y, 5, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#f472b6'; // Oxygen
            ctx.beginPath(); ctx.arc(m.x - 7, m.y, 4.5, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(m.x + 7, m.y, 4.5, 0, Math.PI*2); ctx.fill();
          } else if (m.type === 'H2O') {
            // Water (Red Oxygen center, 2 White Hydrogen)
            ctx.fillStyle = '#f472b6'; // Oxygen
            ctx.beginPath(); ctx.arc(m.x, m.y, 5, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#f8fafc'; // Hydrogen
            const hx1 = m.x - 5; const hy1 = m.y + 4;
            const hx2 = m.x + 5; const hy2 = m.y + 4;
            ctx.beginPath(); ctx.arc(hx1, hy1, 2.8, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(hx2, hy2, 2.8, 0, Math.PI*2); ctx.fill();
          }
        });

        // Draw Flash Reaction Effect (Step 2/3 transitions)
        if (chemPulse > 0) {
          ctx.fillStyle = `rgba(52, 211, 153, ${chemPulse * 0.45})`;
          ctx.fillRect(40, 20, w - 80, h - 45);
          chemPulse -= 0.025; // Fade out flash
        }
      }

      animFrameId = requestAnimationFrame(draw);
    }

    // Helper: Draw Vector Arrow
    function drawArrow(fromx, fromy, tox, toy) {
      const headlen = 6;
      const angle = Math.atan2(toy - fromy, tox - fromx);
      ctx.beginPath();
      ctx.moveTo(fromx, fromy);
      ctx.lineTo(tox, toy);
      ctx.lineTo(tox - headlen * Math.cos(angle - Math.PI / 6), toy - headlen * Math.sin(angle - Math.PI / 6));
      ctx.moveTo(tox, toy);
      ctx.lineTo(tox - headlen * Math.cos(angle + Math.PI / 6), toy - headlen * Math.sin(angle + Math.PI / 6));
      ctx.stroke();
    }

    draw();
  }


  // ==========================================
  // CLICK TO REFRESH / LOGO (CINEMATIC)
  // ==========================================
  brandLogo.addEventListener('click', () => {
    playSound('click');
    document.body.style.transition = 'opacity 0.6s ease';
    document.body.style.opacity = '0';
    setTimeout(() => {
      window.location.reload();
    }, 600);
  });

  // ==========================================
  // FORMULA DRAWER TOGGLE & AUTO-HIGHLIGHT
  // ==========================================
  btnFormulas.addEventListener('click', () => {
    formulasDrawer.classList.add('open');
    highlightFormulaSection(currentTopic);
    renderMathOnElement(formulasDrawer);
  });

  btnCloseFormulas.addEventListener('click', () => {
    formulasDrawer.classList.remove('open');
  });

  function highlightFormulaSection(topic) {
    document.querySelectorAll('.formula-section').forEach(sec => {
      sec.classList.remove('active');
    });
    if (topic === 'physics') {
      document.getElementById('sec-physics').classList.add('active');
    } else if (topic === 'math') {
      document.getElementById('sec-math').classList.add('active');
    } else if (topic === 'chemistry') {
      document.getElementById('sec-chemistry').classList.add('active');
    }
  }


  // ==========================================
  // EXAMPLE CHALLENGE SELECTION & METRICS
  // ==========================================
  btnExampleList.forEach(btn => {
    btn.addEventListener('click', () => {
      btnExampleList.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const problemText = btn.getAttribute('data-problem');
      inputProblem.value = problemText;
      setupError.style.display = 'none';

      // Dynamically update educational metrics and formula topic
      if (problemText.includes('incline')) {
        metricTopic.textContent = 'CLASSICAL MECHANICS (JEE)';
        metricLevel.textContent = 'HIGH DENSITY';
        currentTopic = 'physics';
      } else if (problemText.includes('limit')) {
        metricTopic.textContent = 'CALCULUS & LIMITS (JEE)';
        metricLevel.textContent = 'ADVANCED COMPLEXITY';
        currentTopic = 'math';
      } else if (problemText.includes('grams of CO2')) {
        metricTopic.textContent = 'PHYSICAL CHEMISTRY (JEE/NEET)';
        metricLevel.textContent = 'CORE CONCEPT';
        currentTopic = 'chemistry';
      }
    });
  });

  // ==========================================
  // SESSION INITIALIZATION (CINEMATIC ORB EXPANSION)
  // ==========================================
  btnStartSolve.addEventListener('click', async () => {
    const problemText = inputProblem.value.trim();
    if (!problemText) {
      alert('Please enter a problem statement.');
      return;
    }

    btnStartSolve.disabled = true;
    btnStartSolve.textContent = 'INITIALIZING CORE...';
    setupError.style.display = 'none';

    try {
      const res = await fetch('/api/chat/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ problem: problemText })
      });

      if (!res.ok) {
        const err = await res.json();
        if (err.error && err.error.includes('GEMINI_API_KEY')) {
          setupError.style.display = 'block';
          return;
        }
        throw new Error(err.error || 'Failed to initialize session');
      }

      const data = await res.json();
      sessionId = data.sessionId;

      // Reset any manual mouse parallax offsets before expanding
      giantEnergyCore.style.transform = 'none';
      giantInnerRing.style.transform = 'none';
      giantMiddleRing.style.transform = 'none';
      giantOuterRing.style.transform = 'none';

      // Trigger Audio Powerup
      playSound('powerup');

      // Trigger Cinematic Orb Expansion (Cover screen like a loading transition)
      setupOverlay.classList.add('transitioning');

      setTimeout(() => {
        activeProblemCard.textContent = problemText;
        renderMathOnElement(activeProblemCard);

        // Complete transition and switch screens
        setupOverlay.style.display = 'none';
        setupOverlay.classList.remove('transitioning');
        
        workspace.style.display = 'grid';
        btnNewProblem.style.display = 'block';

        // Start Sidebar Visualizer Loop
        startVisualizerLoop();

        // Clear previous messages
        chatMessages.innerHTML = '';

        // Append first tutor message
        appendMessage('tutor', data.message);
        updateProgress(data.step, data.progress);
        triggerShockwave();
      }, 850); // Match CSS transition duration

    } catch (err) {
      alert('Error initializing console: ' + err.message);
      setupOverlay.classList.remove('transitioning');
    } finally {
      btnStartSolve.disabled = false;
      btnStartSolve.textContent = 'INITIALIZE CONSOLE';
    }
  });

  // Dynamic Typing State (Orb starts vibrating/listening)
  chatInput.addEventListener('input', () => {
    if (chatInput.value.trim().length > 0) {
      setOrbState('listening', 'LISTENING...');
    } else {
      restoreStepState();
    }
  });

  // Send Message Handler
  async function sendMessage() {
    const messageText = chatInput.value.trim();
    if (!messageText || !sessionId) return;

    appendMessage('student', messageText);
    chatInput.value = '';
    
    setControlsEnabled(false);
    setOrbState('processing', 'COMPUTING...');
    playSound('transmit');

    try {
      const res = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: messageText })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to transmit message');
      }

      const data = await res.json();
      
      // If advancing in Chemistry, trigger a molecular reaction flash
      if (currentTopic === 'chemistry' && data.step > currentStep) {
        triggerChemistryReaction();
      }

      appendMessage('tutor', data.message);
      updateProgress(data.step, data.progress);
      triggerShockwave();

    } catch (err) {
      appendMessage('tutor', `⚠️ *Transmission Error: ${err.message}*`);
      setOrbState('focused', 'CORE ERROR');
    } finally {
      setControlsEnabled(true);
    }
  }

  btnSend.addEventListener('click', sendMessage);
  chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  });

  // Nudge / Hint Trigger
  btnNudge.addEventListener('click', async () => {
    if (!sessionId) return;
    
    appendMessage('student', '💡 Requesting cognitive nudge/hint.');
    setControlsEnabled(false);
    setOrbState('processing', 'RETRIEVING NUDGE...');
    playSound('transmit');

    try {
      const res = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: 'I am stuck. Please give me a nudge/hint.' })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to retrieve hint');
      }

      const data = await res.json();
      appendMessage('tutor', data.message);
      updateProgress(data.step, data.progress);
      triggerShockwave();

    } catch (err) {
      appendMessage('tutor', `⚠️ *Retrieval Error: ${err.message}*`);
      setOrbState('focused', 'CORE ERROR');
    } finally {
      setControlsEnabled(true);
    }
  });

  // Learn Basics / Concept Primer Trigger
  btnLearnBasics.addEventListener('click', async () => {
    if (!sessionId) return;
    
    appendMessage('student', '📘 I want to learn the basics of this concept first.');
    setControlsEnabled(false);
    setOrbState('processing', 'RETRIEVING PRIMER...');
    playSound('transmit');

    try {
      const res = await fetch('/api/chat/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, message: 'Please explain the foundational concept behind this problem.' })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to retrieve concept primer');
      }

      const data = await res.json();
      appendMessage('tutor', data.message);
      updateProgress(data.step, data.progress);
      triggerShockwave();

    } catch (err) {
      appendMessage('tutor', `⚠️ *Retrieval Error: ${err.message}*`);
      setOrbState('focused', 'CORE ERROR');
    } finally {
      setControlsEnabled(true);
    }
  });

  // Reset to New Problem (Cinematic Orb Expansion Fly-Back)
  btnNewProblem.addEventListener('click', () => {
    if (confirm('Reset active console session?')) {
      playSound('powerup');
      if (animFrameId) cancelAnimationFrame(animFrameId);
      
      workspace.classList.add('workspace-transitioning-out');
      workspace.classList.add('transitioning-out');

      setTimeout(() => {
        sessionId = null;
        inputProblem.value = '';
        
        workspace.style.display = 'none';
        workspace.classList.remove('workspace-transitioning-out');
        workspace.classList.remove('transitioning-out');

        // Show setup overlay with panels already slid out and core scaled up
        setupOverlay.classList.add('transitioning');
        setupOverlay.style.display = 'flex';
        btnNewProblem.style.display = 'none';
        setupError.style.display = 'none';
        setOrbState('curious', 'STANDBY');

        // Force browser layout recalculation
        giantCoreWrapper.offsetHeight;

        // Shrink core back and slide panels in
        setupOverlay.classList.remove('transitioning');
      }, 850); // Match CSS transition duration
    }
  });

  // Helper: Append Message Bubble with smooth fade-in, voice output, and chime sound
  function appendMessage(sender, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    
    const senderName = sender === 'tutor' ? 'LOGIC CORE' : 'USER';
    
    msgDiv.innerHTML = `
      <span class="message-sender">${senderName}</span>
      <div class="message-bubble">${formatMarkdown(text)}</div>
    `;
    
    chatMessages.appendChild(msgDiv);
    
    // Render math on the new message bubble
    renderMathOnElement(msgDiv);
    
    // Play chime sound & trigger voice speaking for incoming tutor messages
    if (sender === 'tutor') {
      playSound('chime');
      speakText(text);
    }
    
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  // Helper: Enable/Disable Inputs
  function setControlsEnabled(enabled) {
    chatInput.disabled = !enabled;
    btnSend.disabled = !enabled;
    btnNudge.disabled = !enabled;
    btnLearnBasics.disabled = !enabled;
    if (enabled) {
      chatInput.focus();
    }
  }

  // Helper: Set Orb State
  function setOrbState(state, statusText) {
    aiOrb.className = 'energy-orb';
    if (state !== 'curious') {
      aiOrb.classList.add(state);
    }
    robotStatus.textContent = statusText;
  }

  // Helper: Trigger Shockwave Ring Animation
  function triggerShockwave() {
    const wrapper = document.querySelector('.orb-wrapper');
    if (!wrapper) return;
    const ripple = document.createElement('div');
    ripple.className = 'shockwave-ring';
    wrapper.appendChild(ripple);
    
    setTimeout(() => {
      ripple.remove();
    }, 800);
  }

  // Helper: Trigger Victory Spark Burst (Triumph Animation)
  function triggerVictorySparks() {
    playSound('victory');
    const rect = orbWrapper.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    for (let i = 0; i < 30; i++) {
      const spark = document.createElement('div');
      spark.className = 'victory-spark';
      
      spark.style.left = `${centerX}px`;
      spark.style.top = `${centerY}px`;
      
      const angle = Math.random() * Math.PI * 2;
      const velocity = Math.random() * 140 + 60;
      const dx = Math.cos(angle) * velocity;
      const dy = Math.sin(angle) * velocity;

      spark.style.setProperty('--dx', `${dx}px`);
      spark.style.setProperty('--dy', `${dy}px`);
      
      document.body.appendChild(spark);

      setTimeout(() => {
        spark.remove();
      }, 1400);
    }
  }

  // Helper: Restore step state based on currentStep
  function restoreStepState() {
    if (currentStep === 1) {
      setOrbState('curious', 'ANALYZING INQUIRY');
    } else if (currentStep === 2) {
      setOrbState('thinking', 'FORMULATING MATRICES');
    } else if (currentStep === 3) {
      setOrbState('focused', 'PROCESSING SOLUTIONS');
    } else if (currentStep === 4 || currentProgress >= 95) {
      setOrbState('happy', 'VERIFIED PROOF');
    }
  }

  // Helper: Update Progress Sidebar
  function updateProgress(step, progress) {
    const previousProgress = currentProgress;
    currentStep = step;
    currentProgress = progress;
    
    progressBarFill.style.width = `${progress}%`;
    progressText.textContent = `${progress}% ANALYSIS`;

    if (progress >= 100 && previousProgress < 100) {
      setTimeout(triggerVictorySparks, 300);
    }

    // Update theme colors to "get warmer" as steps progress (Encouraging, non-alarming palette)
    const root = document.documentElement;
    if (step === 1) {
      // Step 1: Calming Indigo
      root.style.setProperty('--accent-primary', '#818cf8');
      root.style.setProperty('--accent-secondary', '#6366f1');
      root.style.setProperty('--nebula-left-color', 'rgba(99, 102, 241, 0.4)');
      root.style.setProperty('--nebula-right-color', 'rgba(129, 140, 248, 0.3)');
      root.style.setProperty('--theme-glow', 'rgba(99, 102, 241, 0.15)');
      root.style.setProperty('--text-glow', 'rgba(99, 102, 241, 0.5)');
    } else if (step === 2) {
      // Step 2: Soft Lavender
      root.style.setProperty('--accent-primary', '#c084fc');
      root.style.setProperty('--accent-secondary', '#a855f7');
      root.style.setProperty('--nebula-left-color', 'rgba(168, 85, 247, 0.4)');
      root.style.setProperty('--nebula-right-color', 'rgba(192, 132, 252, 0.3)');
      root.style.setProperty('--theme-glow', 'rgba(168, 85, 247, 0.15)');
      root.style.setProperty('--text-glow', 'rgba(168, 85, 247, 0.5)');
    } else if (step === 3) {
      // Step 3: Soft Rose/Peach (Warm, encouraging, not alarming)
      root.style.setProperty('--accent-primary', '#f472b6');
      root.style.setProperty('--accent-secondary', '#db2777');
      root.style.setProperty('--nebula-left-color', 'rgba(219, 39, 119, 0.35)');
      root.style.setProperty('--nebula-right-color', 'rgba(244, 114, 182, 0.25)');
      root.style.setProperty('--theme-glow', 'rgba(219, 39, 119, 0.12)');
      root.style.setProperty('--text-glow', 'rgba(219, 39, 119, 0.4)');
    } else if (step === 4 || progress >= 95) {
      // Step 4: Calming Mint Green
      root.style.setProperty('--accent-primary', '#34d399');
      root.style.setProperty('--accent-secondary', '#059669');
      root.style.setProperty('--nebula-left-color', 'rgba(5, 150, 105, 0.35)');
      root.style.setProperty('--nebula-right-color', 'rgba(52, 211, 153, 0.25)');
      root.style.setProperty('--theme-glow', 'rgba(5, 150, 105, 0.12)');
      root.style.setProperty('--text-glow', 'rgba(5, 150, 105, 0.4)');
    }

    restoreStepState();

    for (let i = 1; i <= 4; i++) {
      const stepEl = document.getElementById(`step-${i}`);
      if (i < step) {
        stepEl.className = 'step-item completed';
      } else if (i === step) {
        stepEl.className = 'step-item active';
      } else {
        stepEl.className = 'step-item';
      }
    }
  }

  // Helper: Render LaTeX math on a DOM element using KaTeX
  function renderMathOnElement(element) {
    if (window.renderMathInElement) {
      window.renderMathInElement(element, {
        delimiters: [
          {left: '$$', right: '$$', display: true},
          {left: '$', right: '$', display: false},
          {left: '\\(', right: '\\)', display: false},
          {left: '\\[', right: '\\[', display: true}
        ],
        throwOnError: false
      });
    }
  }

  // Helper: Basic Markdown Parser
  function formatMarkdown(text) {
    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Headings (H3 and H4) - parse before replacing line breaks
    html = html.replace(/^#### (.*$)/gim, '<h4>$1</h4>');
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');

    html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    html = html.replace(/\n/g, '<br>');

    return html;
  }

  // ==========================================
  // OPTIMIZED PARALLAX, TILT & MAGNETIC HOVER
  // ==========================================

  // 1. Giant Core Parallax (Landing Page)
  let giantCoreRect = null;
  function updateGiantCoreRect() {
    if (setupOverlay.style.display !== 'none') {
      giantCoreRect = giantCoreWrapper.getBoundingClientRect();
    }
  }
  window.addEventListener('resize', () => { giantCoreRect = null; });
  setupOverlay.addEventListener('mouseenter', updateGiantCoreRect);

  document.addEventListener('mousemove', (e) => {
    if (setupOverlay.style.display === 'none' || setupOverlay.classList.contains('transitioning')) return;

    if (!giantCoreRect) {
      giantCoreRect = giantCoreWrapper.getBoundingClientRect();
    }

    const coreX = giantCoreRect.left + giantCoreRect.width / 2;
    const coreY = giantCoreRect.top + giantCoreRect.height / 2;

    const dx = e.clientX - coreX;
    const dy = e.clientY - coreY;

    const txCore = (dx / window.innerWidth) * 30;
    const tyCore = (dy / window.innerHeight) * 30;

    const txInner = (dx / window.innerWidth) * 12;
    const tyInner = (dy / window.innerHeight) * 12;

    const txMiddle = -(dx / window.innerWidth) * 10;
    const tyMiddle = -(dy / window.innerHeight) * 10;

    const txOuter = -(dx / window.innerWidth) * 20;
    const tyOuter = -(dy / window.innerHeight) * 20;

    giantEnergyCore.style.transform = `translate3d(${txCore}px, ${tyCore}px, 0)`;
    giantInnerRing.style.transform = `translate3d(${txInner}px, ${tyInner}px, 0)`;
    giantMiddleRing.style.transform = `translate3d(${txMiddle}px, ${tyMiddle}px, 0)`;
    giantOuterRing.style.transform = `translate3d(${txOuter}px, ${tyOuter}px, 0)`;
  });

  setupOverlay.addEventListener('mouseleave', () => {
    if (setupOverlay.classList.contains('transitioning')) return;
    giantEnergyCore.style.transform = 'none';
    giantInnerRing.style.transform = 'none';
    giantMiddleRing.style.transform = 'none';
    giantOuterRing.style.transform = 'none';
    giantCoreRect = null;
  });

  // 2. 3D Tilt Effect on Landing Cards
  const landingCards = document.querySelectorAll('.deck-panel');
  landingCards.forEach(card => {
    let rect = null;
    card.addEventListener('mouseenter', () => {
      rect = card.getBoundingClientRect();
    });
    card.addEventListener('mousemove', (e) => {
      if (!rect) rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const xc = rect.width / 2;
      const yc = rect.height / 2;
      
      const angleX = -(y - yc) / 20;
      const angleY = (x - xc) / 20;
      
      card.style.transform = `perspective(1000px) rotateX(${angleX}deg) rotateY(${angleY}deg) translateY(-2px)`;
    });
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'none';
      rect = null;
    });
  });

  // 3. Workspace Orb Parallax (Sidebar)
  const sidebar = document.querySelector('.sidebar');
  const orbWrapper = document.querySelector('.orb-wrapper');
  let orbWrapperRect = null;

  function updateOrbRect() {
    if (workspace.style.display !== 'none') {
      orbWrapperRect = orbWrapper.getBoundingClientRect();
    }
  }
  window.addEventListener('resize', () => { orbWrapperRect = null; });
  sidebar.addEventListener('mouseenter', updateOrbRect);

  sidebar.addEventListener('mousemove', (e) => {
    if (workspace.style.display === 'none' || workspace.classList.contains('transitioning-out')) return;

    if (!orbWrapperRect) {
      orbWrapperRect = orbWrapper.getBoundingClientRect();
    }

    const orbX = orbWrapperRect.left + orbWrapperRect.width / 2;
    const orbY = orbWrapperRect.top + orbWrapperRect.height / 2;

    const dx = e.clientX - orbX;
    const dy = e.clientY - orbY;

    const txWrapper = (dx / window.innerWidth) * 12;
    const tyWrapper = (dy / window.innerHeight) * 12;

    const txOrb = (dx / window.innerWidth) * 8;
    const tyOrb = (dy / window.innerHeight) * 8;

    orbWrapper.style.transform = `translate3d(${txWrapper}px, ${tyWrapper}px, 0)`;
    aiOrb.style.transform = `translate3d(${txOrb}px, ${tyOrb}px, 0)`;
  });

  sidebar.addEventListener('mouseleave', () => {
    if (workspace.classList.contains('transitioning-out')) return;
    orbWrapper.style.transform = 'none';
    aiOrb.style.transform = 'none';
    orbWrapperRect = null;
  });

  // 4. Magnetic Hover Effect on Quick-Assist Chips
  function applyMagneticEffect(el) {
    let rect = null;
    
    function updateRect() {
      if (workspace.style.display !== 'none') {
        rect = el.getBoundingClientRect();
      }
    }
    
    window.addEventListener('resize', () => { rect = null; });
    chatMessages.addEventListener('scroll', () => { rect = null; });
    el.addEventListener('mouseenter', updateRect);

    document.addEventListener('mousemove', (e) => {
      if (workspace.style.display === 'none') return;
      if (!rect) rect = el.getBoundingClientRect();
      
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      
      const dist = Math.hypot(dx, dy);
      
      if (dist < 75) {
        const pullX = (dx / 75) * 12;
        const pullY = (dy / 75) * 12;
        el.style.transform = `translate3d(${pullX}px, ${pullY}px, 0)`;
      } else {
        el.style.transform = 'translate3d(0, 0, 0)';
      }
    });
    
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate3d(0, 0, 0)';
      rect = null;
    });
  }
  applyMagneticEffect(btnNudge);
  applyMagneticEffect(btnLearnBasics);
});
