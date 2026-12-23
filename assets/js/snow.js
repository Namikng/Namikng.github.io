(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduceMotion.matches) return;

  const layer = document.createElement('div');
  layer.className = 'snowfall';
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  layer.appendChild(canvas);
  document.body.appendChild(layer);
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let last = 0;
  let frame = 0;

  const random = (min, max) => min + Math.random() * (max - min);

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.max(24, Math.min(90, Math.floor(width / 16)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: random(0.6, 2.2),
      speed: random(0.25, 0.9),
      drift: random(0.15, 0.6),
      phase: Math.random() * Math.PI * 2,
      opacity: random(0.35, 0.85)
    }));
  }

  function draw(now) {
    if (!last) last = now;
    const dt = Math.min(2, (now - last) / 16.667);
    last = now;

    ctx.clearRect(0, 0, width, height);
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const rgb = dark ? '255,255,255' : '110,130,150';

    for (const flake of particles) {
      flake.y += flake.speed * dt;
      flake.x += Math.sin(now / 1200 + flake.phase) * flake.drift * dt;

      if (flake.y > height + 4) {
        flake.y = -4 - Math.random() * 20;
        flake.x = Math.random() * width;
      }
      if (flake.x < -4) {
        flake.x = width + 4;
      } else if (flake.x > width + 4) {
        flake.x = -4;
      }

      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb},${flake.opacity})`;
      ctx.fill();
    }

    frame = requestAnimationFrame(draw);
  }

  function start() {
    if (frame) return;
    resize();
    last = 0;
    frame = requestAnimationFrame(draw);
  }

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  const onReduceMotionChange = () => {
    if (reduceMotion.matches) stop();
    else start();
  };

  reduceMotion.addEventListener('change', onReduceMotionChange);

  let resizeTimeout = 0;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(resize, 150);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });

  start();
})();