(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const theme = byId('theme');
  const root = document.documentElement;
  function nameTheme() {
    const isDark = root.dataset.theme === 'dark';
    theme.title = isDark ? 'Use light mode' : 'Use dark mode';
    theme.setAttribute('aria-label', theme.title);
    theme.setAttribute('aria-pressed', String(isDark));
  }
  nameTheme();
  theme.hidden = false;
  theme.addEventListener('click', () => {
    if (root.dataset.theme === 'dark') delete root.dataset.theme;
    else root.dataset.theme = 'dark';
    try { localStorage.setItem('portfolio-theme',root.dataset.theme || 'light'); } catch {}
    nameTheme();
  });
  const menu = byId('menu');
  const nav = byId('nav');
  const header = menu.closest('header');
  function toggle(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-expanded', String(open));
  }
  nav.classList.add('enhanced');
  menu.hidden = false;
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    toggle(open);
    if (open) nav.querySelector('a').focus({preventScroll:true});
  });
  nav.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      toggle(false);
      menu.focus();
    }
  });
  document.addEventListener('click', e => {
    if (!header.contains(e.target) || e.target.closest('.resume,.home')) toggle(false);
  });
  document.addEventListener('focusin', e => { if (!header.contains(e.target)) toggle(false); });
  window.matchMedia('(max-width:42rem)').addEventListener('change', () => toggle(false));
  window.addEventListener('pageshow', () => toggle(false));

  const clock = byId('clock');
  const zone = 'Australia/Darwin';
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-AU', {timeZone:zone,hour:'numeric',minute:'2-digit',hour12:true});
    const updateClock = () => {
      const now = new Date();
      clock.dateTime = new Intl.DateTimeFormat('en-GB', {timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(now);
      clock.textContent = fmt.format(now) + ' ACST';
    };
    updateClock();
    clock.hidden = byId('time-line').hidden = false;
    window.setInterval(updateClock, 15000);
  }
  byId('year').textContent = new Intl.DateTimeFormat('en-AU',{year:'numeric',timeZone:zone}).format(new Date());


  // Highlight the section underneath the sticky navigation.
  const navigation = [...nav.querySelectorAll('a')];
  const sections = navigation.map(link => byId(link.hash.slice(1)));
  let selected = navigation[0];
  function trackSection() {
    const atBottom = Math.ceil(window.scrollY + window.innerHeight) >= root.scrollHeight - 1;
    const edge = Math.max(header.offsetHeight + 60, innerHeight * .27);
    let active = navigation[0];
    sections.forEach((section,i) => {
      if (section && section.getBoundingClientRect().top <= edge) active = navigation[i];
    });
    // On very tall screens About and Contact can share a scroll position.
    if (atBottom && (location.hash === '#contact' || !document.getElementById('about') ||
        document.getElementById('about').getBoundingClientRect().top < header.offsetHeight - 4)) {
      active = navigation.at(-1);
    }
    if (selected !== active) {
      selected.removeAttribute('aria-current');
      active.setAttribute('aria-current','location');
      selected = active;
    }
  }
  let scheduled = false;
  function refreshSection() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; trackSection(); });
  }
  window.addEventListener('scroll',refreshSection,{passive:true});
  window.addEventListener('resize',refreshSection);
  window.addEventListener('pageshow',refreshSection);
  window.addEventListener('hashchange',refreshSection);
  document.addEventListener('toggle',refreshSection,true);
  const filters = byId('filters');
  if (filters) {
    const filter = byId('filter');
    const projects = [...document.querySelectorAll('[data-category]')];
    const allowed = new Set([...filter.options].map(opt => opt.value));
    function select(value, announce) {
      const active = allowed.has(value) ? value : 'all';
      filter.value = active;
      let visible = 0;
      for (const project of projects) {
        project.hidden = active !== 'all' && !project.dataset.category.split(' ').includes(active);
        if (!project.hidden) visible++;
      }
      if (announce) byId('result').textContent = visible + (visible === 1 ? ' project' : ' projects') + ' shown';
      refreshSection();
    }
    filter.addEventListener('change', () => {
      const value = filter.value;
      select(value, true);
      const url = new URL(location.href);
      if (value === 'all') url.searchParams.delete('work');
      else url.searchParams.set('work', value);
      url.hash = 'projects';
      if (url.protocol.startsWith('http')) history.replaceState(null, '', url);
    });
    const sync = () => select(new URL(location.href).searchParams.get('work'),false);
    sync();
    filters.hidden = false;
    window.addEventListener('popstate', sync);
    window.addEventListener('pageshow', sync);
  }

  const copy = byId('copy');
  const email = byId('email');
  const message = byId('message');
  let timeout;
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email.textContent);
      return true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try {
        if (!document.execCommand('copy')) return false;
        selection.removeAllRanges();
        return true;
      } catch { return false; }
    }
  }
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const done = await copyEmail();
    copy.classList.toggle('copied', done);
    message.textContent = done ? 'Email copied' : 'Email selected. Use your device’s copy command.';
    window.clearTimeout(timeout);
    timeout = window.setTimeout(() => {
      message.textContent = '';
      copy.classList.remove('copied');
    }, 3000);
  });

  // Only the existing public portfolio sends analytics. Previews stay private.
  if (!['sovanndevid.xyz','www.sovanndevid.xyz'].includes(location.hostname)) return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const measurement = 'G-5RKWZN6Y47';
  window.dataLayer = window.dataLayer || [];
  function tag() { window.dataLayer.push(arguments); }
  tag('js', new Date());
  tag('config', measurement, {allow_google_signals:false,allow_ad_personalization_signals:false});
  const analytics = document.createElement('script');
  analytics.async = true;
  analytics.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
  document.head.append(analytics);
  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[data-track]');
    if (!anchor) return;
    const {track, key} = anchor.dataset;
    const props = {page_type:document.body.dataset.page};
    if (track === 'project_open' || track === 'project_demo') props.project_name = key;
    if (track === 'social_click') props.destination = key;
    tag('event', track === 'resume_download' ? track : 'portfolio_' + track, props);
  });
})();
