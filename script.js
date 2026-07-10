(function () {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- kinetic headline: split into animated letters ---------- */
  var titleEl = document.getElementById('kinetic-title');
  var lines = ['ABHINAV', 'SRIVASTAV'];
  var totalDelayStep = 28; // ms per letter
  var globalIndex = 0;

  lines.forEach(function (word, li) {
    var lineEl = document.createElement('span');
    lineEl.className = 'line' + (li === 1 ? ' grad' : '');
    word.split('').forEach(function (ch) {
      var letter = document.createElement('span');
      letter.className = 'letter';
      letter.textContent = ch;
      if (!reduceMotion) {
        letter.style.animationDelay = (300 + globalIndex * totalDelayStep) + 'ms';
      }
      lineEl.appendChild(letter);
      globalIndex++;
    });
    titleEl.appendChild(lineEl);
  });

  /* ---------- typewriter role line ---------- */
  var roles = ['Full-Stack Web Developer', 'React & Python Engineer', 'Building things that ship'];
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
          setTimeout(tick, 1400);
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
      setTimeout(tick, deleting ? 35 : 65);
    }
    setTimeout(tick, globalIndex * totalDelayStep + 500);
  }

  /* ---------- marquee content ---------- */
  var skills = ['JavaScript', 'React.js', 'Python / Flask', 'MySQL', 'REST APIs', 'Git & GitHub', 'HTML5', 'CSS3', 'Chart.js'];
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

  /* ---------- scroll reveals ---------- */
  var revealTargets = document.querySelectorAll('.reveal');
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
  var counters = document.querySelectorAll('.stat-num');
  function animateCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    var start = 0;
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
  var timeline = document.querySelector('.timeline');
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

  /* ---------- tilt on project cards ---------- */
  if (!reduceMotion) {
    document.querySelectorAll('[data-tilt]').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width;
        var py = (e.clientY - rect.top) / rect.height;
        var rx = (py - 0.5) * -6;
        var ry = (px - 0.5) * 6;
        card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
        card.style.setProperty('--mx', (px * 100) + '%');
        card.style.setProperty('--my', (py * 100) + '%');
      });
      card.addEventListener('mouseleave', function () {
        card.style.transform = 'perspective(900px) rotateX(0) rotateY(0) translateY(0)';
      });
    });
  }
})();
