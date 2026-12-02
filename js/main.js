document.addEventListener('DOMContentLoaded', () => {

  /* ---------------- NAV ---------------- */
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav-toggle');
  const mobilePanel = document.querySelector('.mobile-panel');

  const onScroll = () => {
    nav.classList.toggle('is-solid', window.scrollY > 40);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  toggle?.addEventListener('click', () => {
    mobilePanel.classList.toggle('is-open');
  });
  mobilePanel?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => mobilePanel.classList.remove('is-open'));
  });

  /* ---------------- REVEAL ON SCROLL ---------------- */
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -40px 0px' });
  revealEls.forEach(el => io.observe(el));

  /* ---------------- BUTTON RIPPLE ---------------- */
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.left = (e.clientX - rect.left - 10) + 'px';
      ripple.style.top = (e.clientY - rect.top - 10) + 'px';
      ripple.style.width = ripple.style.height = '20px';
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* ---------------- HERO WORKSPACE SCENE ROTATOR ---------------- */
  const scenes = document.querySelectorAll('.ws-scene');
  const dots = document.querySelectorAll('.workspace-dots span');
  let sceneIndex = 0;
  if (scenes.length) {
    setInterval(() => {
      scenes[sceneIndex].classList.remove('is-active');
      dots[sceneIndex]?.classList.remove('is-active');
      sceneIndex = (sceneIndex + 1) % scenes.length;
      scenes[sceneIndex].classList.add('is-active');
      dots[sceneIndex]?.classList.add('is-active');
    }, 3200);
  }

  /* ---------------- TECHNOLOGY CONSTELLATION CANVAS ---------------- */
  const canvas = document.getElementById('techCanvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const labels = ['React','Next.js','Python','FastAPI','Node.js','TypeScript','PHP','MySQL','MongoDB','Firebase','Supabase','OpenAI','Claude','Gemini','Docker','GitHub','Vercel','Cloudflare','GraphQL','REST'];
    let nodes = [];
    let W, H, DPR;
    let hovered = null;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = rect.width; H = rect.height;
      canvas.width = W * DPR; canvas.height = H * DPR;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      buildNodes();
    }

    function buildNodes() {
      nodes = labels.map((label, i) => {
        const angle = (i / labels.length) * Math.PI * 2;
        const radius = Math.min(W, H) * (0.30 + (i % 3) * 0.07);
        const cx = W / 2 + Math.cos(angle) * radius;
        const cy = H / 2 + Math.sin(angle) * radius * (H / W > 0.8 ? 1 : 0.82);
        return {
          label, x: cx, y: cy,
          baseX: cx, baseY: cy,
          r: 2.6 + (i % 3),
          phase: Math.random() * Math.PI * 2,
        };
      });
    }

    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2;

      // gentle float
      nodes.forEach(n => {
        if (!reduceMotion) {
          n.x = n.baseX + Math.sin(t / 1800 + n.phase) * 4;
          n.y = n.baseY + Math.cos(t / 2000 + n.phase) * 4;
        } else { n.x = n.baseX; n.y = n.baseY; }
      });

      // core node
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#00E5FF';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(0,229,255,.35)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // connections to core
      nodes.forEach(n => {
        const isHot = hovered === n;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(n.x, n.y);
        ctx.strokeStyle = isHot ? 'rgba(0,229,255,.75)' : 'rgba(255,255,255,.07)';
        ctx.lineWidth = isHot ? 1.2 : .6;
        ctx.stroke();
      });

      // sparse mesh between neighbours
      nodes.forEach((n, i) => {
        const next = nodes[(i + 1) % nodes.length];
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(next.x, next.y);
        ctx.strokeStyle = 'rgba(255,255,255,.045)';
        ctx.lineWidth = .5;
        ctx.stroke();
      });

      // nodes
      ctx.font = '10.5px "IBM Plex Mono", monospace';
      nodes.forEach(n => {
        const isHot = hovered === n;
        ctx.beginPath();
        ctx.arc(n.x, n.y, isHot ? n.r + 1.8 : n.r, 0, Math.PI * 2);
        ctx.fillStyle = isHot ? '#00E5FF' : 'rgba(255,255,255,.65)';
        ctx.fill();

        if (isHot) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 7, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(0,229,255,.4)';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          const tw = ctx.measureText(n.label).width;
          const tx = Math.min(Math.max(n.x - tw / 2, 4), W - tw - 4);
          const ty = n.y - 14 < 10 ? n.y + 22 : n.y - 14;
          ctx.fillText(n.label, tx, ty);
        }
      });

      if (!reduceMotion) requestAnimationFrame(draw);
    }

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      let closest = null, closestDist = 18;
      nodes.forEach(n => {
        const d = Math.hypot(n.x - mx, n.y - my);
        if (d < closestDist) { closest = n; closestDist = d; }
      });
      hovered = closest;
      canvas.style.cursor = closest ? 'pointer' : 'default';
      if (reduceMotion) draw(0);
    });
    canvas.addEventListener('mouseleave', () => { hovered = null; if (reduceMotion) draw(0); });

    window.addEventListener('resize', resize, { passive: true });
    resize();
    requestAnimationFrame(draw);
  }

  /* ---------------- TECH CHIP <-> CANVAS LINK ---------------- */
  document.querySelectorAll('.tech-chip').forEach(chip => {
    chip.addEventListener('mouseenter', () => chip.classList.add('is-active'));
    chip.addEventListener('mouseleave', () => chip.classList.remove('is-active'));
  });

  /* ---------------- CONTACT FORM: pill selects ---------------- */
  document.querySelectorAll('.pill-group').forEach(group => {
    group.addEventListener('click', (e) => {
      const opt = e.target.closest('.pill-opt');
      if (!opt) return;
      group.querySelectorAll('.pill-opt').forEach(o => o.classList.remove('is-selected'));
      opt.classList.add('is-selected');
      const hiddenInput = group.parentElement.querySelector('input[type="hidden"]');
      if (hiddenInput) hiddenInput.value = opt.dataset.value || opt.textContent.trim();
    });
  });

  /* ---------------- FILE DROP LABEL ---------------- */
  const fileInput = document.getElementById('fileUpload');
  const fileDrop = document.querySelector('.file-drop');
  fileInput?.addEventListener('change', () => {
    if (fileInput.files.length) {
      fileDrop.textContent = `${fileInput.files.length} file(s) attached — click to change`;
    }
  });

  /* ---------------- CONTACT FORM SUBMIT ---------------- */
  const form = document.getElementById('contactForm');
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData(form);

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json'
        }
      });

      if (response.ok) {
        document.querySelector('.form-body').classList.add('is-hidden');
        document.querySelector('.form-success').classList.add('is-visible');
      } else {
        alert('Oops! There was a problem submitting your form. Please try again.');
      }
    } catch (error) {
      alert('Oops! There was a network error. Please check your connection.');
    }
  });

  /* ---------------- FOOTER YEAR ---------------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});