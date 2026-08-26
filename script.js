(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = window.matchMedia('(pointer: coarse)').matches;
  if (isTouch) document.body.classList.add('has-touch');

  /* ---------- kinetic headline: split into animated letters ---------- */
  var titleEl = document.getElementById('kinetic-title');
  var lines = ['ABHINAV', 'SRIVASTAV'];
  var totalDelayStep = 26; // ms per letter
  var globalIndex = 0;

  lines.forEach(function (word, li) {
    var lineEl = document.createElement('span');
    lineEl.className = 'line' + (li === 1 ? ' grad' : '');
    word.split('').forEach(function (ch) {
      var letter = document.createElement('span');
      letter.className = 'letter';
      letter.textContent = ch;
      if (!reduceMotion) {
        letter.style.animationDelay = (200 + globalIndex * totalDelayStep) + 'ms';
      }
      lineEl.appendChild(letter);
      globalIndex++;
    });
    titleEl.appendChild(lineEl);
  });

  /* ---------- typewriter animated line ---------- */
  var roles = ['Building modern web experiences.', 'Turning ideas into functional products.', 'Frontend • Backend • UI • APIs'];
  var roleEl = document.getElementById('role-text');
  if (reduceMotion) {
    roleEl.textContent = roles[0];
  } else {
    var ri = 0, ci = 0, deleting = false;
    function tick() {
      var word = roles[ri];
      if (!deleting) {
        ci++;
        roleEl.textContent = word.slice(0, ci);
        if (ci === word.length) {
          deleting = true;
          setTimeout(tick, 1500);
          return;
        }
      } else {
        ci--;
        roleEl.textContent = word.slice(0, ci);
        if (ci === 0) {
          deleting = false;
          ri = (ri + 1) % roles.length;
        }
      }
      setTimeout(tick, deleting ? 28 : 55);
    }
    setTimeout(tick, globalIndex * totalDelayStep + 450);
  }

  /* ---------- marquee content ---------- */
  var skills = ['JavaScript', 'React.js', 'Python / Flask', 'MySQL', 'REST APIs', 'AI Integration', 'Git & GitHub', 'HTML5', 'CSS3', 'Automation'];
  var track = document.getElementById('marquee-track');
  function buildMarquee() {
    var html = '';
    for (var rep = 0; rep < 2; rep++) {
      skills.forEach(function (s) {
        html += '<span>' + s + '</span><span class="dot">✦</span>';
      });
    }
    track.innerHTML = html;
  }
  buildMarquee();

  /* ---------- cursor glow blob ---------- */
  var glow = document.getElementById('cursor-glow');
  if (!reduceMotion && glow) {
    var gx = window.innerWidth / 2, gy = window.innerHeight / 2, tx = gx, ty = gy;
    window.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
    });
    function loop() {
      gx += (tx - gx) * 0.12;
      gy += (ty - gy) * 0.12;
      glow.style.transform = 'translate(' + gx + 'px,' + gy + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ---------- custom dev cursor (dot + ring) ---------- */
  var cursorDot = document.getElementById('cursor-dot');
  var cursorRing = document.getElementById('cursor-ring');
  if (!isTouch && cursorDot && cursorRing) {
    var cdx = 0, cdy = 0, crx = 0, cry = 0, ctx = 0, cty = 0, started = false;
    window.addEventListener('mousemove', function (e) {
      ctx = e.clientX; cty = e.clientY;
      cursorDot.style.left = ctx + 'px';
      cursorDot.style.top = cty + 'px';
      if (!started) { started = true; document.body.classList.add('cursor-ready'); crx = ctx; cry = cty; }
    });
    function ringLoop() {
      crx += (ctx - crx) * 0.18;
      cry += (cty - cry) * 0.18;
      cursorRing.style.left = crx + 'px';
      cursorRing.style.top = cry + 'px';
      requestAnimationFrame(ringLoop);
    }
    ringLoop();

    document.querySelectorAll('a, button, .filter-btn').forEach(function (el) {
      el.addEventListener('mouseenter', function () { cursorRing.classList.add('is-magnetic'); });
      el.addEventListener('mouseleave', function () { cursorRing.classList.remove('is-magnetic'); });
    });
  }

  /* ---------- sticky nav: scroll state, hide on scroll down, active section ---------- */
  var nav = document.getElementById('site-nav');
  var lastScroll = 0;
  var navLinks = document.querySelectorAll('.navlinks-dev a[href^="#"]');
  var devSections = ['about', 'work', 'stack', 'experience', 'education', 'contact'];
  function onScroll() {
    var y = window.scrollY;
    if (nav) {
      nav.classList.toggle('nav-scrolled', y > 40);
      if (y > lastScroll && y > 200) nav.classList.add('nav-hidden');
      else nav.classList.remove('nav-hidden');
    }
    lastScroll = y;

    var current = null;
    devSections.forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) current = id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('is-active', a.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile hamburger menu ---------- */
  var hamburger = document.getElementById('hamburger');
  var mobilePanel = document.getElementById('mobile-panel');
  if (hamburger && mobilePanel) {
    hamburger.addEventListener('click', function () {
      var open = hamburger.classList.toggle('is-open');
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
      mobilePanel.classList.toggle('is-open', open);
    });
    mobilePanel.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        hamburger.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobilePanel.classList.remove('is-open');
      });
    });
  }

  /* ---------- "Hire me" popover: shows email + phone, each opens its own app ---------- */
  var hirePopover = document.getElementById('hire-popover');
  var lastFocusedHireTrigger = null;
  function openHirePopover(trigger) {
    if (!hirePopover) return;
    lastFocusedHireTrigger = trigger || null;
    hirePopover.classList.add('is-open');
    hirePopover.setAttribute('aria-hidden', 'false');
    document.querySelectorAll('.hire-trigger').forEach(function (t) { t.setAttribute('aria-expanded', 'true'); });
    document.body.style.overflow = 'hidden';
    var closeBtn = hirePopover.querySelector('.hire-popover-close');
    if (closeBtn) closeBtn.focus();
  }
  function closeHirePopover() {
    if (!hirePopover) return;
    hirePopover.classList.remove('is-open');
    hirePopover.setAttribute('aria-hidden', 'true');
    document.querySelectorAll('.hire-trigger').forEach(function (t) { t.setAttribute('aria-expanded', 'false'); });
    document.body.style.overflow = '';
    if (lastFocusedHireTrigger) lastFocusedHireTrigger.focus();
  }
  document.querySelectorAll('.hire-trigger').forEach(function (trigger) {
    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      openHirePopover(trigger);
      /* close the mobile menu underneath, if it was open */
      if (hamburger && hamburger.classList.contains('is-open')) {
        hamburger.classList.remove('is-open');
        hamburger.setAttribute('aria-expanded', 'false');
        mobilePanel.classList.remove('is-open');
      }
    });
  });
  if (hirePopover) {
    hirePopover.querySelectorAll('[data-hire-close]').forEach(function (el) {
      el.addEventListener('click', closeHirePopover);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && hirePopover.classList.contains('is-open')) closeHirePopover();
    });
  }

  /* ---------- back to top ---------- */
  var backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* ---------- hero 3D parallax ---------- */
  var hero3d = document.getElementById('hero-3d');
  var hero3dStage = document.getElementById('hero-3d-stage');
  if (!reduceMotion && hero3d && hero3dStage && !isTouch) {
    hero3d.addEventListener('mousemove', function (e) {
      var rect = hero3d.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width - 0.5;
      var py = (e.clientY - rect.top) / rect.height - 0.5;
      hero3dStage.style.transform = 'rotateX(' + (py * -22) + 'deg) rotateY(' + (px * 30) + 'deg) translateZ(' + (Math.abs(px) * 30) + 'px)';
    });
    hero3d.addEventListener('mouseleave', function () {
      hero3dStage.style.transform = 'rotateX(0) rotateY(0) translateZ(0)';
    });
  }

  /* ---------- ambient particle canvas ---------- */
  (function particles() {
    if (reduceMotion) return;
    var scene = document.getElementById('bg-scene');
    if (!scene) return;
    var canvas = document.createElement('canvas');
    scene.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var w, h, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var particlesArr = [];
    var COUNT = window.innerWidth < 720 ? 22 : 42;

    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    var colors = ['rgba(59,130,246,', 'rgba(139,92,246,', 'rgba(34,211,238,'];
    for (var i = 0; i < COUNT; i++) {
      particlesArr.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.6,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        c: colors[i % colors.length],
        a: Math.random() * 0.5 + 0.2
      });
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      particlesArr.forEach(function (p) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = w; if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h; if (p.y > h) p.y = 0;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c + p.a + ')';
        ctx.fill();
      });
      requestAnimationFrame(draw);
    }
    draw();
  })();

  /* ---------- scroll reveals ---------- */
  var revealTargets = document.querySelectorAll('.reveal, .reveal-scale, .reveal-blur');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealTargets.forEach(function (el) { obs.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- animated stat counters ---------- */
  var counters = document.querySelectorAll('.stat-num, .d-stat-num');
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    var duration = 1200;
    var startTime = null;
    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          cObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { cObs.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- timeline fill on scroll ---------- */
  document.querySelectorAll('.timeline, .d-timeline').forEach(function (timeline) {
    if (timeline && 'IntersectionObserver' in window) {
      var tObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            tObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });
      tObs.observe(timeline);
    }
  });

  /* ---------- tilt on cards (delegated, works for dynamically-built project cards) ---------- */
  if (!reduceMotion && !isTouch) {
    document.addEventListener('mousemove', function (e) {
      var card = e.target.closest && e.target.closest('[data-tilt]');
      if (!card) return;
      var rect = card.getBoundingClientRect();
      var px = (e.clientX - rect.left) / rect.width;
      var py = (e.clientY - rect.top) / rect.height;
      var rx = (py - 0.5) * -16;
      var ry = (px - 0.5) * 16;
      card.style.transform = 'perspective(1000px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-8px) translateZ(12px) scale(1.015)';
      card.style.setProperty('--mx', (px * 100) + '%');
      card.style.setProperty('--my', (py * 100) + '%');
      card.style.setProperty('--glare', (px * 100) + '%');
      var shadowX = ry * -1.6;
      var shadowY = 26 - rx * 1.2;
      card.style.setProperty('--tilt-shadow',
        shadowX + 'px ' + shadowY + 'px 55px -24px rgba(59,130,246,0.55), ' +
        (shadowX * 0.4) + 'px ' + (shadowY * 0.4) + 'px 20px -12px rgba(139,92,246,0.4)');
    });
    document.addEventListener('mouseout', function (e) {
      var card = e.target.closest && e.target.closest('[data-tilt]');
      if (!card) return;
      var toEl = e.relatedTarget;
      if (toEl && card.contains(toEl)) return;
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0) translateZ(0) scale(1)';
      card.style.removeProperty('--tilt-shadow');
    });
  }

  /* =====================================================
     PROJECTS — data, render, filter, modal
     ===================================================== */
  var projectData = [
    {
      id: 'p01', num: 'P01', status: 'academic', filters: ['full-stack', 'frontend'], accent: 'green',
      category: 'Full-Stack Web Application · Academic Project',
      title: 'Authenticity Validator for Academia',
      shortDesc: 'A certificate verification platform that lets a user upload an academic certificate and returns a result on whether it appears authentic or potentially fake.',
      problem: 'Institutions and individuals often have no fast, self-serve way to sanity-check whether an academic certificate looks genuine, which leaves room for fraudulent documents to slip through unnoticed.',
      solution: 'Built a certificate upload and verification flow where a submitted document is run through a verification workflow and the user is shown a clear real/fake result, backed by a tested, user-friendly interface.',
      features: ['Certificate upload interface', 'Document verification workflow', 'Real / potentially-fake result indication', 'Responsive, user-friendly design', 'Structured testing across upload scenarios', 'UI and functional issue tracking'],
      tech: ['HTML', 'CSS', 'JavaScript', 'UI/UX Design', 'QA Testing'],
      role: 'Frontend developer and tester on the team. Designed and built the certificate upload interface and overall UI/UX, then tested the verification workflow across different upload scenarios — identifying UI and functional issues to help ship a smoother user experience.',
      type: 'Full-stack web application',
      howItWorks: ['User uploads an academic certificate through the interface.', 'The system processes the uploaded document.', 'The verification workflow analyzes the certificate.', 'The user receives a clear authentic / potentially-fake result.'],
      learned: 'Sharpened my eye for upload-flow UX and edge cases — designing an interface that stays clear and trustworthy across a wide range of certificate formats, and structuring manual test scenarios to catch UI and functional issues before they reach a user.',
      live: null
    },
    {
      id: 'p02', num: 'P02', status: 'live', filters: ['live', 'full-stack', 'data'], accent: 'green',
      category: 'Web Application · Inventory Management',
      title: 'Real-Time Inventory Management System',
      shortDesc: 'A web application built for supermarket and store owners to view and manage their daily orders and inventory activity from a single centralized dashboard.',
      problem: 'Store owners often track daily orders and inventory manually across notebooks or spreadsheets, which is slow, error-prone and hard to review at a glance.',
      solution: 'Built a centralized dashboard where daily orders and inventory information are organized and visualized in one place, cutting down the need for manual tracking.',
      features: ['Daily order tracking', 'Order management', 'Inventory management', 'Centralized dashboard', 'Data visualization', 'Organized order information', 'Easy-to-use interface'],
      tech: ['HTML', 'CSS', 'JavaScript', 'Chart.js'],
      role: 'Built the front-end dashboard — the layout for viewing daily orders and inventory, the data visualization components, and the overall interface that brings order and inventory information into one organized, easy-to-scan view.',
      type: 'Web application',
      howItWorks: ['Store owner logs into the dashboard.', 'Daily orders and inventory data are pulled into a centralized view.', 'Information is organized and visualized for quick monitoring.', 'Owner reviews and manages orders without manual tracking.'],
      learned: 'Learned how to design a dashboard around what a non-technical business owner actually needs to glance at daily — prioritizing clarity and organization over raw feature count, and using visualization to make order data easier to act on.',
      live: 'https://abhinav2283.github.io/inventory-management-system/'
    },
    {
      id: 'p03', num: 'P03', status: 'live', filters: ['live', 'frontend'], accent: 'green',
      category: 'Frontend Web Development',
      title: 'Restaurant Website',
      shortDesc: 'A responsive restaurant website with an interactive interface, dynamic menu presentation and smooth navigation across different devices.',
      problem: 'Small restaurants need an accessible, mobile-friendly site to showcase their menu and identity without depending on a third-party listing platform.',
      solution: 'Designed and built a responsive restaurant website with an interactive UI, dynamic menu display, and smooth navigation that holds up across devices.',
      features: ['Responsive design', 'Interactive UI', 'Dynamic menu display', 'Smooth navigation', 'Mobile-friendly interface'],
      tech: ['HTML', 'CSS', 'JavaScript'],
      role: 'Designed and built the site end to end — layout, dynamic menu presentation, interactivity and responsive behavior across breakpoints.',
      type: 'Frontend web development',
      howItWorks: ['Visitor lands on the homepage and browses the interactive layout.', 'Menu section renders dynamically as the visitor navigates it.', 'Navigation adapts smoothly across desktop, tablet and mobile.'],
      learned: 'Practiced translating a visual brief into a fully responsive layout — handling breakpoints, dynamic content rendering and interaction polish without a framework, using plain HTML/CSS/JS.',
      live: 'https://abhinav2283.github.io/restaurent-web/'
    },
    {
      id: 'p04', num: 'P04', status: 'concept', filters: ['data'], accent: 'green',
      category: 'Data Visualization / Dashboard',
      title: 'Digital Data Dashboard',
      shortDesc: 'An interactive dashboard that presents financial and business data through KPIs, dynamic charts and filters for at-a-glance analysis.',
      problem: 'Raw financial and business data spread across spreadsheets is hard to interpret quickly, making it difficult to spot trends, outliers or KPI shifts at a glance.',
      solution: 'Built an interactive dashboard with KPI cards, dynamic charts and data filters, plus validation rules, so key numbers can be read and sliced instantly.',
      features: ['Interactive KPIs', 'Dynamic charts', 'Data filtering', 'Data validation', 'Visual analytics', 'Easy-to-understand dashboard'],
      tech: ['Excel', 'KPIs', 'Data Visualization'],
      role: 'Designed the dashboard structure, KPI layout, chart logic and filtering — turning raw tabular data into a dashboard that is fast to read and validate.',
      type: 'Data dashboard',
      howItWorks: ['Raw financial/business data is loaded into the sheet.', 'Data validation rules check the incoming data.', 'KPIs and charts recalculate dynamically.', 'User filters the dashboard to drill into specific segments.'],
      learned: 'Deepened my understanding of KPI design and data validation — how to structure a dataset so dashboards stay accurate and readable as filters are applied, a mindset I now carry into web-based data visualization.',
      live: null
    }
  ];

  var grid = document.getElementById('project-grid');
  function statusBadge(p) {
    if (p.status === 'live') return '<span class="status-badge is-live"><span class="sdot"></span>Live</span>';
    if (p.status === 'concept') return '<span class="status-badge is-concept">Personal Project</span>';
    if (p.status === 'slot') return '<span class="status-badge is-slot">Open Slot</span>';
    return '<span class="status-badge is-academic">Academic</span>';
  }
  function renderProjects() {
    var html = '';
    projectData.forEach(function (p) {
      var slotCls = p.isSlot ? ' is-slot' : '';
      html += '<div class="project-card' + slotCls + '" data-id="' + p.id + '" data-filters="' + p.filters.join(' ') + '" data-accent="green" data-tilt tabindex="0" role="button" aria-haspopup="dialog">';
      html += '<span class="p-topbar"></span>';
      html += '<div class="project-top"><span class="project-index">' + p.num + ' / ' + (p.isSlot ? 'Open Slot' : p.category) + '</span>' + statusBadge(p) + '</div>';
      html += '<div class="p-cat">' + p.category + '</div>';
      html += '<h3>' + p.title + '</h3>';
      html += '<p class="p-desc">' + p.shortDesc + '</p>';
      html += '<div class="tag-row">' + p.tech.map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('') + '</div>';
      html += '<div class="p-view">View Details <span class="arrow">→</span></div>';
      html += '</div>';
    });
    grid.innerHTML = html;
  }
  renderProjects();

  /* filtering */
  var filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      var f = btn.getAttribute('data-filter');
      document.querySelectorAll('.project-card').forEach(function (card) {
        var filters = card.getAttribute('data-filters').split(' ');
        var show = f === 'all' || filters.indexOf(f) !== -1;
        card.classList.toggle('is-hidden', !show);
      });
    });
  });

  /* modal */
  var modal = document.getElementById('project-modal');
  var lastFocusedProject = null;
  function findProject(id) {
    for (var i = 0; i < projectData.length; i++) if (projectData[i].id === id) return projectData[i];
    return null;
  }
  function openProjectModal(id) {
    var p = findProject(id);
    if (!p || !modal) return;
    var panelEl = modal.querySelector('.modal-panel');
    panelEl.style.setProperty('--modal-accent', '#39FF14');
    panelEl.style.setProperty('--modal-accent-soft', 'rgba(57,255,20,0.18)');
    modal.querySelector('.modal-index').textContent = 'PROJECT ' + p.num.replace('P', '');
    modal.querySelector('.modal-title').textContent = p.title;
    var statusLabel = p.status === 'live' ? 'Status: Live'
      : p.status === 'concept' ? 'Status: Personal Project'
      : p.status === 'slot' ? 'Status: Open Slot' : 'Status: Academic';
    modal.querySelector('.modal-meta').innerHTML =
      '<span>' + p.category + '</span><span>' + statusLabel + '</span><span>' + p.type + '</span>';
    modal.querySelector('.modal-desc p').textContent = p.shortDesc;
    modal.querySelector('.modal-problem p').textContent = p.problem;
    modal.querySelector('.modal-solution p').textContent = p.solution;
    var featEl = modal.querySelector('.modal-features ul');
    featEl.innerHTML = '';
    p.features.forEach(function (f) { var li = document.createElement('li'); li.textContent = f; featEl.appendChild(li); });
    modal.querySelector('.modal-role p').textContent = p.role;

    var howBlock = modal.querySelector('.modal-how');
    var howEl = modal.querySelector('.modal-how ol');
    howEl.innerHTML = '';
    if (p.howItWorks && p.howItWorks.length) {
      howBlock.style.display = '';
      p.howItWorks.forEach(function (s) { var li = document.createElement('li'); li.textContent = s; howEl.appendChild(li); });
    } else {
      howBlock.style.display = 'none';
    }

    var toolsEl = modal.querySelector('.modal-tools');
    toolsEl.innerHTML = '';
    p.tech.forEach(function (t) { var span = document.createElement('span'); span.className = 'tag'; span.textContent = t; toolsEl.appendChild(span); });

    var learnedBlock = modal.querySelector('.modal-learned');
    if (p.learned) {
      learnedBlock.style.display = '';
      learnedBlock.querySelector('p').textContent = p.learned;
    } else {
      learnedBlock.style.display = 'none';
    }

    var hasLiveLink = typeof p.live === 'string' && /^https?:\/\//.test(p.live);

    var actionsEl = modal.querySelector('.modal-actions');
    actionsEl.innerHTML = '';
    if (hasLiveLink) {
      var note1 = document.createElement('div');
      note1.className = 'modal-note';
      note1.textContent = 'Scroll down for the Live Project button →';
      actionsEl.appendChild(note1);
    } else if (p.status === 'concept') {
      var note3 = document.createElement('div');
      note3.className = 'modal-note';
      note3.textContent = 'Personal / practice project — not a deployed website, so there is no live link for this one.';
      actionsEl.appendChild(note3);
    } else {
      var note2 = document.createElement('div');
      note2.className = 'modal-note';
      note2.textContent = p.isSlot ? 'This is an open project slot — fill it in with your next build.' : 'Academic project — not publicly deployed, so no live link is available.';
      actionsEl.appendChild(note2);
    }

    /* floating "Live Project" CTA — becomes visible once the user scrolls into the details */
    var fab = modal.querySelector('.modal-live-fab');
    fab.innerHTML = '';
    if (hasLiveLink) {
      var fabBtn = document.createElement('a');
      fabBtn.href = p.live; fabBtn.className = 'btn btn-primary modal-fab-btn'; fabBtn.textContent = 'Live Project ↗';
      fabBtn.target = '_blank'; fabBtn.rel = 'noopener';
      fab.appendChild(fabBtn);
      fab.setAttribute('aria-hidden', 'false');
    } else {
      fab.setAttribute('aria-hidden', 'true');
    }
    fab.classList.remove('is-visible');

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var closeBtn = modal.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();

    var panelForScroll = modal.querySelector('.modal-panel');
    if (panelForScroll) panelForScroll.scrollTop = 0;
  }
  function closeProjectModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    var fab = modal.querySelector('.modal-live-fab');
    if (fab) fab.classList.remove('is-visible');
    if (lastFocusedProject) lastFocusedProject.focus();
  }

  /* reveal the floating Live Project button once the user has scrolled a bit into the panel */
  var scrollPanel = modal ? modal.querySelector('.modal-panel') : null;
  if (scrollPanel) {
    scrollPanel.addEventListener('scroll', function () {
      var fab = modal.querySelector('.modal-live-fab');
      if (!fab || fab.getAttribute('aria-hidden') === 'true') return;
      fab.classList.toggle('is-visible', scrollPanel.scrollTop > 80);
    }, { passive: true });
  }
  document.addEventListener('click', function (e) {
    var card = e.target.closest && e.target.closest('.project-card');
    if (card) { lastFocusedProject = card; openProjectModal(card.getAttribute('data-id')); }
  });
  document.addEventListener('keydown', function (e) {
    var card = e.target.closest && e.target.closest('.project-card');
    if (card && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      lastFocusedProject = card;
      openProjectModal(card.getAttribute('data-id'));
    }
  });
  if (modal) {
    modal.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', closeProjectModal); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) closeProjectModal();
    });
  }

  /* =====================================================
     GRAPHIC DESIGN VIEW — kinetic title, typewriter, marquee
     ===================================================== */
  var dTitleEl = document.getElementById('d-kinetic-title');
  if (dTitleEl) {
    var dLines = [
      { text: 'ABHINAV', cls: 'd-ink-line' },
      { text: 'CREATES', cls: 'd-accent-line' }
    ];
    var dStep = 30, dIndex = 0;
    dLines.forEach(function (row) {
      var lineEl = document.createElement('span');
      lineEl.className = 'd-line ' + row.cls;
      row.text.split('').forEach(function (ch) {
        var letter = document.createElement('span');
        letter.className = 'd-letter';
        letter.textContent = ch;
        if (!reduceMotion) letter.style.animationDelay = (250 + dIndex * dStep) + 'ms';
        lineEl.appendChild(letter);
        dIndex++;
      });
      dTitleEl.appendChild(lineEl);
    });
  }

  var dRoles = ['Graphic Designer', 'Brand & Visual Identity', 'Turning briefs into visuals'];
  var dRoleEl = document.getElementById('d-role-text');
  var dTypewriterStarted = false;
  function startDesignTypewriter() {
    if (dTypewriterStarted || !dRoleEl) return;
    dTypewriterStarted = true;
    if (reduceMotion) { dRoleEl.textContent = dRoles[0]; return; }
    var dri = 0, dci = 0, ddeleting = false;
    function dtick() {
      var word = dRoles[dri];
      if (!ddeleting) {
        dci++;
        dRoleEl.textContent = word.slice(0, dci);
        if (dci === word.length) { ddeleting = true; setTimeout(dtick, 1400); return; }
      } else {
        dci--;
        dRoleEl.textContent = word.slice(0, dci);
        if (dci === 0) { ddeleting = false; dri = (dri + 1) % dRoles.length; }
      }
      setTimeout(dtick, ddeleting ? 35 : 65);
    }
    setTimeout(dtick, 500);
  }

  var dSkills = ['Photoshop', 'Illustrator', 'Blender', 'CorelDRAW', 'Canva', 'Figma', 'Typography', 'Branding & Identity'];
  var dTrack = document.getElementById('d-marquee-track');
  if (dTrack) {
    var dHtml = '';
    for (var drep = 0; drep < 2; drep++) {
      dSkills.forEach(function (s) { dHtml += '<span>' + s + '</span><span class="d-dot">✦</span>'; });
    }
    dTrack.innerHTML = dHtml;
  }

  /* extra reveal observer for the design-view timeline (handled above by shared query) */

  /* ---------- registration-mark cursor (design mode) ---------- */
  var regCursor = document.getElementById('reg-cursor');
  if (!reduceMotion && regCursor) {
    var rgx = window.innerWidth / 2, rgy = window.innerHeight / 2, rtx = rgx, rty = rgy;
    window.addEventListener('mousemove', function (e) { rtx = e.clientX; rty = e.clientY; });
    function regLoop() {
      rgx += (rtx - rgx) * 0.22;
      rgy += (rty - rgy) * 0.22;
      regCursor.style.transform = 'translate(' + rgx + 'px,' + rgy + 'px)';
      requestAnimationFrame(regLoop);
    }
    regLoop();
  }

  /* =====================================================
     PROJECT CASE STUDIES (design view) — click a design card to expand
     ===================================================== */
  var designProjectData = {
    social: {
      tag: 'Social media & event design',
      title: 'Social Media Design — College Society',
      art: '<svg viewBox="0 0 200 200" class="d-art-svg"><rect x="52" y="20" width="96" height="160" rx="18" class="art-frame"/><rect x="66" y="46" width="68" height="68" rx="10" class="art-c"/><circle cx="100" cy="80" r="18" class="art-m"/><rect x="66" y="128" width="68" height="10" class="art-y-block"/></svg>',
      bullets: [
        'Designed promotional posters, banners, and social media graphics for college events.',
        "Created visually engaging content while following the society's branding guidelines.",
        'Collaborated with event coordinators to deliver creative designs within deadlines.',
        'Used Adobe Photoshop, Illustrator, and Canva to produce digital marketing materials.'
      ],
      tools: ['Photoshop', 'Illustrator', 'Canva']
    },
    ngo: {
      tag: 'Awareness campaign',
      title: 'Awareness Campaign Design — NGO',
      art: '<svg viewBox="0 0 200 200" class="d-art-svg"><circle cx="100" cy="95" r="58" class="art-frame"/><path d="M100 68c-9-14-32-10-32 8 0 20 32 40 32 40s32-20 32-40c0-18-23-22-32-8z" class="art-m"/><rect x="70" y="150" width="60" height="10" rx="5" class="art-y-block"/></svg>',
      bullets: [
        'Designed social media posts, posters, and awareness campaign creatives for an NGO.',
        'Developed impactful visuals to communicate campaign messages effectively.',
        'Worked closely with team members to ensure consistent branding across all designs.',
        'Delivered creative assets for both online and offline promotional activities.'
      ],
      tools: ['Photoshop', 'Illustrator', 'Canva']
    }
  };

  var dProjectModal = document.getElementById('d-project-modal');
  var lastFocusedCard = null;

  function openDesignModal(id) {
    var data = designProjectData[id];
    if (!data || !dProjectModal) return;
    dProjectModal.querySelector('.d-modal-art').innerHTML = data.art;
    dProjectModal.querySelector('.d-modal-tag').textContent = data.tag;
    dProjectModal.querySelector('.d-modal-title').textContent = data.title;
    var bulletsEl = dProjectModal.querySelector('.d-modal-bullets');
    bulletsEl.innerHTML = '';
    data.bullets.forEach(function (b) {
      var li = document.createElement('li');
      li.textContent = b;
      bulletsEl.appendChild(li);
    });
    var toolsEl = dProjectModal.querySelector('.d-modal-tools');
    toolsEl.innerHTML = '';
    data.tools.forEach(function (t) {
      var span = document.createElement('span');
      span.className = 'd-tag';
      span.textContent = t;
      toolsEl.appendChild(span);
    });
    dProjectModal.classList.add('is-open');
    dProjectModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    var closeBtn = dProjectModal.querySelector('.d-modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeDesignModal() {
    if (!dProjectModal) return;
    dProjectModal.classList.remove('is-open');
    dProjectModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedCard) lastFocusedCard.focus();
  }

  document.querySelectorAll('.d-card[data-project]').forEach(function (card) {
    card.addEventListener('click', function () {
      lastFocusedCard = card;
      openDesignModal(card.getAttribute('data-project'));
    });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        lastFocusedCard = card;
        openDesignModal(card.getAttribute('data-project'));
      }
    });
  });

  if (dProjectModal) {
    dProjectModal.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeDesignModal);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && dProjectModal.classList.contains('is-open')) closeDesignModal();
    });
  }

  /* =====================================================
     MODE TOGGLE — printing-press transition between
     the developer portfolio and the design portfolio
     ===================================================== */
  var modeToggle = document.getElementById('mode-toggle');
  var transitionEl = document.getElementById('mode-transition');
  var devView = document.getElementById('dev-view');
  var designView = document.getElementById('designer-view');
  var designEntered = false;
  var mobileDevLinks = document.querySelector('.navlinks-dev-mobile');
  var mobileDesignLinks = document.querySelector('.navlinks-design-mobile');

  function playPress(callback) {
    if (reduceMotion || !transitionEl) { callback(); return; }
    transitionEl.classList.remove('running');
    void transitionEl.offsetWidth; // restart animation
    transitionEl.classList.add('running');
    setTimeout(callback, 480);
    setTimeout(function () { transitionEl.classList.remove('running'); }, 1250);
  }

  if (modeToggle) {
    modeToggle.addEventListener('click', function () {
      var goingToDesign = document.body.getAttribute('data-mode') !== 'design';
      playPress(function () {
        document.body.setAttribute('data-mode', goingToDesign ? 'design' : 'dev');
        if (mobileDevLinks && mobileDesignLinks) {
          mobileDevLinks.style.display = goingToDesign ? 'none' : 'block';
          mobileDesignLinks.style.display = goingToDesign ? 'block' : 'none';
        }
        if (goingToDesign) {
          devView.classList.remove('is-active');
          designView.classList.add('is-active');
          window.scrollTo(0, 0);
          if (!designEntered) { designEntered = true; startDesignTypewriter(); }
        } else {
          designView.classList.remove('is-active');
          devView.classList.add('is-active');
          window.scrollTo(0, 0);
        }
      });
    });
  }
})();
