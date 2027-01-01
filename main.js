// Apply the saved palette before the stylesheet loads.
(() => {
  const key = 'portfolio-theme';
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: light)');
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const apply = light => {
    root.dataset.theme = light ? 'light' : 'dark';
    const button = document.querySelector('.theme');
    if (!button) return;
    button.hidden = false;
    button.setAttribute('aria-checked', String(light));
    button.title = light ? 'Switch to dark theme' : 'Switch to light theme';
  };
  apply(saved ? saved === 'light' : system.matches);
  document.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.theme === 'light');
    if (!document.querySelector('.theme')) return;
    document.querySelector('.theme').addEventListener('click', () => {
      apply(root.dataset.theme !== 'light');
      saved = root.dataset.theme;
      try { localStorage.setItem(key, saved); } catch {}
    });
    system.addEventListener('change', event => {
      if (!saved) apply(event.matches);
    });
  });
})();

document.addEventListener('DOMContentLoaded', () => {
  if (!document.querySelector('.art')) return;

  // Mobile menu and email copy button
  (() => {
    const header = document.querySelector('header');
    const toggle = header.querySelector('.menu');
    const links = header.querySelector('nav');
    toggle.hidden = false;
    header.classList.add('enhanced');

    function setMenu(open) {
      toggle.setAttribute('aria-expanded', String(open));
      header.classList.toggle('expanded', open);
    }
    toggle.addEventListener('click', () => setMenu(!header.classList.contains('expanded')));
    document.addEventListener('click', e => {
      if (!toggle.contains(e.target)) setMenu(false);
    });
    document.addEventListener('focusin', e => {
      if (!header.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && header.classList.contains('expanded')) {
        setMenu(false);
        toggle.focus();
      }
    });
    const items = [...links.querySelectorAll('a')];
    const sections = items.map(a => document.querySelector(a.hash));
    function markSection() {
      const selected = sections.findIndex(section => {
        const box = section.getBoundingClientRect();
        return box.top <= 120 && box.bottom > 120;
      });
      items.forEach((item, i) => {
        if (i === selected) item.setAttribute('aria-current', 'location');
        else item.removeAttribute('aria-current');
      });
    }
    window.addEventListener('scroll', markSection, { passive: true });
    markSection();
    const copy = document.querySelector('.copy');
    const status = document.querySelector('footer output');
    copy.hidden = !navigator.clipboard;
    let timeout;
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(document.querySelector('.mail a').textContent);
        status.textContent = 'Email copied';
      } catch {
        status.textContent = 'Select the email address to copy it.';
      }
      clearTimeout(timeout);
      timeout = setTimeout(() => { status.textContent = ''; }, 3000);
    });
  })();

  // Organization orbit
  const art = document.querySelector('.art');
  const motion = art.querySelector('.motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const label = document.createElement('div');
  label.className = 'orbit-info';
  label.setAttribute('aria-hidden', 'true');
  art.append(label);
  let active, tapped;

  function setRunning(on) {
    art.classList.toggle('running', on);
    motion.title = on ? 'Pause rotation' : 'Resume rotation';
    motion.setAttribute('aria-label', motion.title);
  }
  function show(node) {
    active?.classList.remove('active');
    active = node;
    art.classList.toggle('holding', Boolean(node));
    label.classList.toggle('visible', Boolean(node));
    if (!node) return;
    node.classList.add('active');
    label.replaceChildren(...node.querySelector('span').cloneNode(true).childNodes);
    const box = node.getBoundingClientRect();
    const frame = art.getBoundingClientRect();
    const center = box.left + box.width / 2;
    const margin = label.offsetWidth / 2 + 8;
    const x = Math.max(margin, Math.min(document.documentElement.clientWidth - margin, center));
    const y = box.top < frame.top + frame.height / 2
      ? box.bottom + 8 : box.top - label.offsetHeight - 8;
    label.style.left = (x - frame.left) + 'px';
    label.style.top = (y - frame.top) + 'px';
  }
  window.addEventListener('resize', () => show(active));
  motion.hidden = false;
  setRunning(!preference.matches);
  preference.addEventListener('change', () => setRunning(!preference.matches));
  motion.addEventListener('click', () => setRunning(!art.classList.contains('running')));
  for (const node of art.querySelectorAll('.node')) {
    node.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse') show(node);
    });
    node.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse' && active === node) show(art.querySelector('.node:focus-visible'));
    });
    node.addEventListener('focus', () => show(node));
    node.addEventListener('blur', () => {
      if (active === node) show(null);
    });
    node.addEventListener('click', e => {
      if (e.detail && (e.pointerType === 'touch' || (!e.pointerType && matchMedia('(hover: none)').matches)) && tapped !== node) {
        e.preventDefault();
        tapped = node;
        show(node);
      }
    });
  }
  document.addEventListener('pointerdown', e => {
    if (!tapped?.contains(e.target)) tapped = null;
    if (!e.target.closest('.node')) show(null);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      tapped = null;
      show(null);
    }
  });

  // Merged pull requests
  (() => {
    const total = document.querySelector('#merged-total');
    const link = total.closest('a');
    const entries = [...document.querySelectorAll('.ring .node')].map(node => {
      const query = new URL(node.href).searchParams.get('q');
      return {
        node, query,
        name: node.querySelector('span').firstChild.textContent,
        count: Number.parseInt(node.querySelector('small').textContent, 10)
      };
    });
    const key = 'portfolio:merged:v1:' + entries.map(entry => entry.query).join('|');
    const interval = 5 * 60 * 1000;
    const format = n => n + ' merged PR' + (n === 1 ? '' : 's');
    const valid = n => Number.isSafeInteger(n) && n >= 0;
    let pending = false;
    let next = 0;
    let lastFull = 0;

    function render() {
      for (const { node, name, count } of entries) {
        const text = format(count);
        node.querySelector('small').textContent = text;
        node.setAttribute('aria-label', name + ', ' + text);
        if (node === active) show(node);
      }
      total.textContent = format(entries.reduce((sum, entry) => sum + entry.count, 0));
      link.title = 'Across ' + entries.length + ' organizations · ' +
        (lastFull ? 'Last full refresh ' + new Date(lastFull).toLocaleString()
                  : 'Using saved counts until GitHub responds');
    }

    function restore() {
      try {
        const snapshot = JSON.parse(localStorage.getItem(key));
        if (!snapshot || !valid(snapshot.at) || snapshot.at > Date.now() ||
            !valid(snapshot.lastFull) || snapshot.lastFull > snapshot.at ||
            !Array.isArray(snapshot.counts) || snapshot.counts.length !== entries.length ||
            !snapshot.counts.every(valid)) return;
        entries.forEach((entry, i) => { entry.count = snapshot.counts[i]; });
        next = snapshot.at + interval;
        lastFull = snapshot.lastFull;
        render();
      } catch { /* Storage may be disabled. */ }
    }

    async function fetchCount(query) {
      const params = new URLSearchParams({ q: query, per_page: '1' });
      const response = await fetch('https://api.github.com/search/issues?' + params, {
        credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) throw new Error('GitHub search unavailable');
      const data = await response.json();
      if (data.incomplete_results !== false || !valid(data.total_count)) {
        throw new Error('Incomplete GitHub results');
      }
      return data.total_count;
    }

    async function refresh() {
      if (pending || document.hidden || Date.now() < next) return;
      restore();
      if (Date.now() < next) return;
      pending = true;
      try {
        let updated = 0;
        // Serialize requests to avoid bursts against the public GitHub API.
        for (const entry of entries) {
          try {
            entry.count = await fetchCount(entry.query);
            updated++;
          } catch { /* Keep this organization's previous value. */ }
        }
        const at = Date.now();
        next = at + interval;
        if (updated === entries.length) lastFull = at;
        render();
        try {
          localStorage.setItem(key, JSON.stringify({
            at, lastFull, counts: entries.map(entry => entry.count)
          }));
        } catch { /* Keep the in-memory results. */ }
      } finally {
        pending = false;
      }
    }

    render();
    restore();
    refresh();
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('storage', event => {
      if (!pending && event.key === key) restore();
    });
    setInterval(refresh, 15000);
  })();
});
