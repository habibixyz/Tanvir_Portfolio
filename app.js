document.addEventListener('DOMContentLoaded', () => {
  // Helper to safely call lucide.createIcons without breaking JS if the CDN fails to load
  const safeCreateIcons = () => {
    if (typeof lucide !== 'undefined') {
      try {
        lucide.createIcons();
      } catch (err) {
        console.warn('Lucide failed to render icons:', err);
      }
    } else {
      console.warn('Lucide script is not loaded.');
    }
  };

  // Initialize Lucide Icons
  safeCreateIcons();

  /* --- GLOBAL STATE / VARIABLES --- */
  let activeTheme = 'cyan';
  const themeColors = {
    cyan: { accent: '#06b6d4', glow: 'rgba(6, 182, 212, 0.15)', rgb: '6, 182, 212' },
    purple: { accent: '#a855f7', glow: 'rgba(168, 85, 247, 0.15)', rgb: '168, 85, 247' },
    green: { accent: '#10b981', glow: 'rgba(16, 185, 129, 0.15)', rgb: '16, 185, 129' },
    orange: { accent: '#f97316', glow: 'rgba(249, 115, 22, 0.15)', rgb: '249, 115, 22' }
  };

  /* --- SCROLL PROGRESS & STICKY HEADER --- */
  const scrollProgress = document.getElementById('scroll-progress');
  const header = document.querySelector('header');

  window.addEventListener('scroll', () => {
    // Scroll progress bar
    const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (totalScroll > 0) {
      const percentage = (window.scrollY / totalScroll) * 100;
      scrollProgress.style.width = `${percentage}%`;
    }

    // Sticky header class
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  });

  /* --- INTERSECTION OBSERVER FOR ACTIVE NAV LINKS & ANIMATIONS --- */
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');

  // Nav link observer
  const navObserverOptions = {
    root: null,
    threshold: 0.4,
    rootMargin: '-50px 0px -50px 0px'
  };

  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, navObserverOptions);

  sections.forEach(section => navObserver.observe(section));

  // Fade-in entry animation observer
  const fadeObserverOptions = {
    root: null,
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const fadeObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        
        // Trigger skill bar animations if within skills section
        if (entry.target.id === 'skills') {
          const bars = entry.target.querySelectorAll('.skill-progress-bar span');
          bars.forEach(bar => {
            const width = bar.parentElement.previousElementSibling.lastElementChild.textContent;
            bar.style.width = width;
          });
        }
        
        observer.unobserve(entry.target);
      }
    });
  }, fadeObserverOptions);

  // Add fade-in classes dynamically to main components
  document.querySelectorAll('.skill-card, .project-card, .contact-method-card').forEach(el => {
    el.classList.add('fade-in');
  });

  // Observe all fade-in elements
  document.querySelectorAll('.fade-in').forEach(el => fadeObserver.observe(el));

  /* --- MOBILE NAVIGATION MENU --- */
  const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');

  mobileMenuToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    const icon = mobileMenuToggle.querySelector('i');
    if (navMenu.classList.contains('active')) {
      icon.setAttribute('data-lucide', 'x');
    } else {
      icon.setAttribute('data-lucide', 'menu');
    }
    safeCreateIcons();
  });

  // Close mobile menu on nav link clicks
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('active');
      const icon = mobileMenuToggle.querySelector('i');
      icon.setAttribute('data-lucide', 'menu');
      safeCreateIcons();
    });
  });

  /* --- CARD MOUSE SPOTLIGHT GLOW EFFECT --- */
  const updateCardGlow = (e, card) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    card.style.setProperty('--mouse-x', `${x}px`);
    card.style.setProperty('--mouse-y', `${y}px`);
  };

  document.querySelectorAll('.glow-card').forEach(card => {
    card.addEventListener('mousemove', (e) => updateCardGlow(e, card));
  });

  /* --- HERO TYPING ANIMATION --- */
  const typingText = document.getElementById('typing-text');
  const phrases = [
    'interactive Uniswap V4 hooks.',
    'real-time AI sports engines.',
    'spiritual text sanctuaries.',
    'low-latency Web3 networks.',
    'psychedelic digital art portals.'
  ];
  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let typingSpeed = 100;

  const typeEffect = () => {
    const currentPhrase = phrases[phraseIndex];
    
    if (isDeleting) {
      typingText.textContent = currentPhrase.substring(0, charIndex - 1);
      charIndex--;
      typingSpeed = 50; // Delete faster
    } else {
      typingText.textContent = currentPhrase.substring(0, charIndex + 1);
      charIndex++;
      typingSpeed = 100;
    }

    if (!isDeleting && charIndex === currentPhrase.length) {
      typingSpeed = 2000; // Pause at end of phrase
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      typingSpeed = 500; // Pause before starting next phrase
    }

    setTimeout(typeEffect, typingSpeed);
  };

  typeEffect();

  /* --- BACKGROUND CANVAS PARTICLES (THREE.JS WITH 2D FALLBACK) --- */
  const canvas = document.getElementById('particle-canvas');
  let threeInitialized = false;
  let particleMaterial, lineMaterial;
  
  const createCircleTexture = (colorHex) => {
    const matCanvas = document.createElement('canvas');
    matCanvas.width = 16;
    matCanvas.height = 16;
    const matCtx = matCanvas.getContext('2d');
    const gradient = matCtx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.3, colorHex);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    matCtx.fillStyle = gradient;
    matCtx.fillRect(0, 0, 16, 16);
    return new THREE.CanvasTexture(matCanvas);
  };

  try {
    if (typeof THREE !== 'undefined') {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
      camera.position.z = 250;

      const renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        alpha: true,
        antialias: true
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      // Particles setup
      const particleCount = 130;
      const particleGeometry = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const velocities = [];
      const range = 400;

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * range;
        positions[i * 3 + 1] = (Math.random() - 0.5) * range;
        positions[i * 3 + 2] = (Math.random() - 0.5) * range;

        velocities.push({
          x: (Math.random() - 0.5) * 0.3,
          y: (Math.random() - 0.5) * 0.3,
          z: (Math.random() - 0.5) * 0.3
        });
      }

      particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      let currentHexColor = themeColors[activeTheme].accent;
      particleMaterial = new THREE.PointsMaterial({
        size: 5,
        map: createCircleTexture(currentHexColor),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      const particles = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particles);

      // Line connections
      const lineGeometry = new THREE.BufferGeometry();
      lineMaterial = new THREE.LineBasicMaterial({
        color: new THREE.Color(currentHexColor),
        transparent: true,
        opacity: 0.15,
        blending: THREE.AdditiveBlending
      });

      const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
      scene.add(lines);

      // Mouse interactivity
      let targetMouseX = 0;
      let targetMouseY = 0;
      let mouseX = 0;
      let mouseY = 0;

      window.addEventListener('mousemove', (e) => {
        targetMouseX = (e.clientX - window.innerWidth / 2) * 0.18;
        targetMouseY = (e.clientY - window.innerHeight / 2) * 0.18;
      });

      window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      });

      const clock = new THREE.Clock();

      const animateThree = () => {
        requestAnimationFrame(animateThree);
        const delta = clock.getDelta();

        // Update positions
        const posAttr = particleGeometry.attributes.position;
        const posArray = posAttr.array;

        for (let i = 0; i < particleCount; i++) {
          const idx = i * 3;
          posArray[idx] += velocities[i].x;
          posArray[idx + 1] += velocities[i].y;
          posArray[idx + 2] += velocities[i].z;

          // Boundary bounce
          if (Math.abs(posArray[idx]) > range / 2) velocities[i].x *= -1;
          if (Math.abs(posArray[idx + 1]) > range / 2) velocities[i].y *= -1;
          if (Math.abs(posArray[idx + 2]) > range / 2) velocities[i].z *= -1;
        }
        posAttr.needsUpdate = true;

        // Dynamic lines
        const linePositions = [];
        const maxDist = 70;

        for (let i = 0; i < particleCount; i++) {
          const p1 = { x: posArray[i * 3], y: posArray[i * 3 + 1], z: posArray[i * 3 + 2] };
          for (let j = i + 1; j < particleCount; j++) {
            const p2 = { x: posArray[j * 3], y: posArray[j * 3 + 1], z: posArray[j * 3 + 2] };
            const dist = Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2 + (p1.z - p2.z) ** 2);
            if (dist < maxDist) {
              linePositions.push(p1.x, p1.y, p1.z);
              linePositions.push(p2.x, p2.y, p2.z);
            }
          }
        }

        lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
        lineGeometry.attributes.position.needsUpdate = true;

        // Camera lerp
        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;
        camera.position.x = mouseX;
        camera.position.y = -mouseY;
        camera.lookAt(scene.position);

        // System rotation
        particles.rotation.y += 0.04 * delta;
        particles.rotation.x += 0.02 * delta;
        lines.rotation.y = particles.rotation.y;
        lines.rotation.x = particles.rotation.x;

        renderer.render(scene, camera);
      };

      animateThree();
      threeInitialized = true;
    }
  } catch (err) {
    console.warn('Three.js failed to initialize, falling back to 2D canvas:', err);
  }

  // Fallback 2D Canvas code:
  if (!threeInitialized) {
    const ctx = canvas.getContext('2d');
    let particlesArray = [];
    const numberOfParticles = 75;
    let mouse = { x: null, y: null, radius: 120 };

    window.addEventListener('mousemove', (e) => {
      mouse.x = e.x;
      mouse.y = e.y;
    });

    window.addEventListener('mouseout', () => {
      mouse.x = null;
      mouse.y = null;
    });

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.radius = Math.random() * 2 + 1;
        this.dx = (Math.random() - 0.5) * 0.4;
        this.dy = (Math.random() - 0.5) * 0.4;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false);
        ctx.fillStyle = themeColors[activeTheme].accent;
        ctx.shadowBlur = 5;
        ctx.shadowColor = themeColors[activeTheme].accent;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      update() {
        if (this.x > canvas.width || this.x < 0) this.dx = -this.dx;
        if (this.y > canvas.height || this.y < 0) this.dy = -this.dy;

        if (mouse.x !== null && mouse.y !== null) {
          let diffX = mouse.x - this.x;
          let diffY = mouse.y - this.y;
          let distance = Math.sqrt(diffX * diffX + diffY * diffY);
          if (distance < mouse.radius) {
            const force = (mouse.radius - distance) / mouse.radius;
            this.x -= diffX / distance * force * 1.5;
            this.y -= diffY / distance * force * 1.5;
          }
        }
        this.x += this.dx;
        this.y += this.dy;
        this.draw();
      }
    }

    const initParticles = () => {
      particlesArray = [];
      for (let i = 0; i < numberOfParticles; i++) {
        particlesArray.push(new Particle());
      }
    };

    const connectParticles = () => {
      let opacity = 1;
      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          let dist = ((particlesArray[a].x - particlesArray[b].x) * (particlesArray[a].x - particlesArray[b].x))
                   + ((particlesArray[a].y - particlesArray[b].y) * (particlesArray[a].y - particlesArray[b].y));
          if (dist < (canvas.width / 8) * (canvas.height / 8)) {
            opacity = 1 - (dist / 12000);
            ctx.strokeStyle = `rgba(${themeColors[activeTheme].rgb}, ${opacity * 0.15})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
            ctx.stroke();
          }
        }
      }
    };

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
      }
      connectParticles();
      requestAnimationFrame(animateParticles);
    };

    initParticles();
    animateParticles();
  }

  /* --- DYNAMIC THEME SELECTOR --- */
  const themeToggle = document.getElementById('theme-menu-toggle');
  const themeOverlay = document.getElementById('theme-picker-overlay');
  const themeClose = document.getElementById('theme-picker-close');
  const themeOptions = document.querySelectorAll('.theme-option');

  themeToggle.addEventListener('click', () => {
    themeOverlay.classList.add('open');
  });

  themeClose.addEventListener('click', () => {
    themeOverlay.classList.remove('open');
  });

  themeOverlay.addEventListener('click', (e) => {
    if (e.target === themeOverlay) themeOverlay.classList.remove('open');
  });

  const applyTheme = (themeName) => {
    activeTheme = themeName;
    const colors = themeColors[themeName];
    
    // Update theme-option UI states
    themeOptions.forEach(opt => {
      opt.classList.remove('active');
      if (opt.getAttribute('data-theme') === themeName) {
        opt.classList.add('active');
      }
    });

    // Inject styles
    document.documentElement.style.setProperty('--accent', colors.accent);
    document.documentElement.style.setProperty('--accent-glow', colors.glow);
    document.documentElement.style.setProperty('--accent-rgb', colors.rgb);
    
    // Smooth scroll indicator border transition
    const avatarRing = document.querySelector('.avatar-glow-ring');
    if (avatarRing) {
      avatarRing.style.background = `linear-gradient(135deg, ${colors.accent}, transparent, ${colors.accent})`;
      avatarRing.style.boxShadow = `0 0 40px ${colors.glow}`;
    }

    // Dynamic Three.js Material updates
    if (threeInitialized && typeof THREE !== 'undefined' && lineMaterial && particleMaterial) {
      lineMaterial.color.set(colors.accent);
      particleMaterial.map = createCircleTexture(colors.accent);
      particleMaterial.needsUpdate = true;
    }
  };

  themeOptions.forEach(option => {
    option.addEventListener('click', () => {
      const theme = option.getAttribute('data-theme');
      applyTheme(theme);
      themeOverlay.classList.remove('open');
    });
  });

  /* --- PROJECTS FILTERS --- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        if (filter === 'all' || categories.includes(filter)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(15px)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 300);
        }
      });
    });
  });

  /* --- INTERACTIVE TERMINAL EMULATOR --- */
  const terminalInput = document.getElementById('terminal-input');
  const terminalBody = document.getElementById('terminal-body');
  const terminalOutput = document.querySelector('.terminal-output');
  let cmdHistory = [];
  let historyIndex = -1;

  // Command map
  const commands = {
    help: () => `Available commands:
  <span class="accent-text">about</span>     - Who I am and my core ideology
  <span class="accent-text">skills</span>    - Technical stack across Frontend, Web3 & AI
  <span class="accent-text">experience</span>- Professional career path and background
  <span class="accent-text">projects</span>  - Details on my web, blockchain, and art work
  <span class="accent-text">art</span>       - Information on my digital art collections
  <span class="accent-text">contact</span>   - Web links, LinkedIn, and socials
  <span class="accent-text">theme [opt]</span>- Switches theme (options: cyan, purple, green, orange)
  <span class="accent-text">matrix</span>    - Execute matrix visual rain
  <span class="accent-text">clear</span>     - Empties the console outputs`,

    about: () => `I'm Tanvir Khan (Imgynaryartt), a Web3 builder, full stack developer, and digital artist.
I specialize in building low-latency, AI-augmented Web3 applications. From Uniswap V4 hook prediction 
jackpots to high-throughput neural score engines, I bridge state-of-the-art tech features with classical
spiritual literature, building reader platforms, low-latency node networks, and surrealist artworks.
I bring 8+ years of operations and supply-chain analysis to clean, production-grade applications.
Type <span class="accent-text">experience</span> to see my career history or <span class="accent-text">projects</span> to see my active creations.`,

    skills: () => `Frontend:  React, Next.js, ES6 JavaScript, HTML5/CSS3, TypeScript, TailwindCSS
Web3:      Solidity, Uniswap V4 Hooks, OKX X Layer, MegaETH networks, Solana integration, Ethers.js
Backend:   Node.js, Express, Socket.IO, Redis, PostgreSQL, Prisma ORM, MongoDB, Supabase
AI Stack:  AI Agents, LLMs (Gemini, Llama), workflows (Claude, Gemini, Antigravity AI)
Creative:  Surrealist Digital Art, Interface Motion Design, Branding & UX`,

    experience: () => `Professional Experience:
• [2024-Pres] <span class="accent-text">Founder & Full-Stack Developer</span> (Independent Projects)
  └─ Shipped GoalRush (V4 Hook & Jackpot), GoalRush Football Engine, Solchat.fun, VYRM Space, Noor Quran.
• [2022-Pres] <span class="accent-text">Independent Consultant</span> (Web3 & Digital Assets)
  └─ Modelled digital asset market cycles, Web3 sentiment, and token launches.
• [2019-2022] <span class="accent-text">Senior Executive - Sourcing & Brand Mgmt</span> at Nykaa Retail
  └─ Managed category operations, pricing/vendor negotiations for MAC, Kama Ayurveda, etc.
  └─ Maintained >95% fill rates, optimized replenishment, and managed custom ERP integrations.
• [2017-2019] <span class="accent-text">Category Executive - Personal Care</span> at VS Omnitrade
  └─ Handled e-retail category operations using Vinculum ERP; optimized replenishment.
• [2013-2017] <span class="accent-text">Retail Merchandiser & Ops</span> (Damul, Future Retail, Godrej)
  └─ Coordinated international logistics, purchase order processing, and store operations.
• [2009-2012] <span class="accent-text">Bachelor of Hospitality (BHM)</span> at AIHMCT, Mumbai`,

    projects: () => `My Main Creations:
[1] <span class="accent-text">GoalRush Ecosystem</span>: Unified Web3 prediction jackpot hook & real-time AI football engine.
    ├─ Demo link:   <a href="https://goalrush.fun" target="_blank" class="accent-text">goalrush.fun</a>
    ├─ Hook Repo:   <a href="https://gitlab.com/tanizcoldz/goal-rush" target="_blank" class="accent-text">gitlab.com/tanizcoldz/goal-rush</a>
    └─ Engine Repo: <a href="https://gitlab.com/tanizcoldz/goal-rush/-/tree/main/football-engine" target="_blank" class="accent-text">gitlab.com/tanizcoldz/goal-rush (Engine)</a>
[2] <span class="accent-text">Solchat.fun</span>: Pay-to-talk decentralized chat platform on Solana.
    └─ Space link: <a href="https://solchat.fun" target="_blank" class="accent-text">solchat.fun</a>
[3] <span class="accent-text">VYRM (Null Network)</span>: Low-latency node operations built on MegaETH.
    └─ Space link: <a href="https://vyrm.space" target="_blank" class="accent-text">vyrm.space</a>
[4] <span class="accent-text">Noor Quran Reader</span>: High-fidelity Quran reader featuring semantic AI searches.
    └─ Reader link: <a href="https://quranonbase.vercel.app/" target="_blank" class="accent-text">quranonbase.vercel.app</a>
[5] <span class="accent-text">Sacred Stories</span>: Unabridged digital sanctuary for classical Dharmic scripture.
    └─ Library link: <a href="https://sacred-story.netlify.app/" target="_blank" class="accent-text">sacred-story.netlify.app</a>
[6] <span class="accent-text">ABSCONDED Book</span>: 'A Builder's Evolution' - developer logs and philosophy book.
    └─ Reading link: <a href="https://absconded.vercel.app/" target="_blank" class="accent-text">absconded.vercel.app</a>
[7] <span class="accent-text">Mirha & Co. Shop</span>: E-commerce wellness storefront displaying organic products.
    └─ Store link: <a href="https://www.mirhaandco.com" target="_blank" class="accent-text">mirhaandco.com</a>`,

    art: () => `iMGYNARYARTT Digital Collectibles:
Explorations in psychedelic, fractal, and spiritual digital illustrations.
• OBJKT Primary: <a href="https://objkt.com/users/tz2SF6mdtUdojQbNhYXgcBPNXC47BNsQx6RF" target="_blank" class="accent-text">View Tezos Collection</a>
• ZORA Editions: <a href="https://zora.co/@ritika" target="_blank" class="accent-text">View Zora Collections</a>
• YouTube:       <a href="https://youtube.com/channel/UCFaxUxBajWCZH05aGV6bhow" target="_blank" class="accent-text">Psychedelic animations channel</a>`,

    contact: () => `Contact Details:
• GitLab (Active): <a href="https://gitlab.com/tanizcoldz" target="_blank" class="accent-text">gitlab.com/tanizcoldz</a>
• GitHub (Flagged):<a href="https://github.com/habibixyz" target="_blank" style="text-decoration: line-through; opacity: 0.6;">github.com/habibixyz</a> (Flagged - Use GitLab)
• Email:           <span class="accent-text">tanizcoldz@gmail.com</span>
• LinkedIn:        <a href="https://www.linkedin.com/in/tanvir-khan-849b003a6/" target="_blank" class="accent-text">linkedin.com/in/tanvir-khan</a>
• Twitter:         <a href="https://x.com/Ritmir11" target="_blank" class="accent-text">x.com/Ritmir11</a>`,

    clear: () => {
      terminalOutput.innerHTML = '';
      return '';
    }
  };

  const handleCommand = (rawInput) => {
    const input = rawInput.trim();
    const parts = input.split(' ');
    const cmd = parts[0].toLowerCase();
    const arg = parts[1] ? parts[1].toLowerCase() : null;

    // Output echo line
    const echoLine = document.createElement('p');
    echoLine.className = 'terminal-command-echo';
    echoLine.innerHTML = `<span class="terminal-prompt">tanvir@portfolio:~$</span> ${input}`;
    terminalOutput.appendChild(echoLine);

    if (input === '') {
      scrollTerminal();
      return;
    }

    const responseLine = document.createElement('div');
    responseLine.className = 'terminal-response';

    if (cmd === 'theme') {
      if (arg && themeColors[arg]) {
        applyTheme(arg);
        responseLine.innerHTML = `Accent color changed to <span class="accent-text">${arg}</span>.`;
      } else {
        responseLine.innerHTML = `Usage: theme [cyan | purple | green | orange]`;
      }
    } else if (cmd === 'matrix') {
      runMatrixRain(responseLine);
    } else if (commands[cmd]) {
      const res = commands[cmd]();
      if (res) responseLine.innerHTML = res;
    } else {
      responseLine.innerHTML = `Command not found: "${cmd}". Type <span class="accent-text">help</span> to list commands.`;
    }

    if (cmd !== 'clear' || (cmd === 'theme' && !themeColors[arg])) {
      terminalOutput.appendChild(responseLine);
    }
    scrollTerminal();
  };

  const scrollTerminal = () => {
    setTimeout(() => {
      terminalBody.scrollTop = terminalBody.scrollHeight;
    }, 20);
  };

  // Matrix Effect inside the terminal output
  const runMatrixRain = (containerEl) => {
    terminalInput.disabled = true;
    containerEl.style.color = '#10b981'; // Green matrix text
    let counter = 0;
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿ';
    
    const interval = setInterval(() => {
      let lineStr = '';
      for (let i = 0; i < 40; i++) {
        lineStr += chars[Math.floor(Math.random() * chars.length)] + ' ';
      }
      const lineNode = document.createElement('p');
      lineNode.textContent = lineStr;
      containerEl.appendChild(lineNode);
      scrollTerminal();

      counter++;
      if (counter > 20) {
        clearInterval(interval);
        terminalInput.disabled = false;
        terminalInput.focus();
        
        const completedNode = document.createElement('p');
        completedNode.innerHTML = `<span class="accent-text">Matrix simulation finalized. Connection stable.</span>`;
        completedNode.style.color = ''; // Reset to main style
        containerEl.appendChild(completedNode);
        scrollTerminal();
      }
    }, 100);
  };

  terminalInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      const inputVal = terminalInput.value;
      handleCommand(inputVal);
      if (inputVal.trim() !== '') {
        cmdHistory.push(inputVal);
      }
      historyIndex = cmdHistory.length;
      terminalInput.value = '';
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex > 0) {
        historyIndex--;
        terminalInput.value = cmdHistory[historyIndex];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex < cmdHistory.length - 1) {
        historyIndex++;
        terminalInput.value = cmdHistory[historyIndex];
      } else {
        historyIndex = cmdHistory.length;
        terminalInput.value = '';
      }
    }
  });

  // Focus terminal input if anywhere inside the terminal box is clicked (Desktop only)
  document.getElementById('terminal-container').addEventListener('click', () => {
    if (window.matchMedia("(hover: hover)").matches) {
      terminalInput.focus();
    }
  });
});
