// Small helper to toggle the lessons/quiz aside on click
(function(){
  const aside = document.querySelector('.lessons-aside');
  const asideItems = document.querySelectorAll('.aside-lesson-item');
  const mainContainer = document.querySelector('.main-container');

  // Create show button (if not already present) with accessible attributes
  let showBtn = document.querySelector('.aside-show-btn');
  if (!showBtn) {
    showBtn = document.createElement('button');
    showBtn.className = 'aside-show-btn';
    showBtn.type = 'button';
    showBtn.setAttribute('aria-label', 'Show sidebar');
    showBtn.setAttribute('aria-expanded', 'false');
    // link control to aside if it has an id
    if (aside && aside.id) showBtn.setAttribute('aria-controls', aside.id);
    showBtn.tabIndex = 0;
    showBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><polyline points="9 6 15 12 9 18"></polyline></svg><span class="aside-show-label" style="margin-left:8px">Show</span>';
    document.body.appendChild(showBtn);

    // keyboard: Enter / Space open aside
    showBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showAside();
      }
    });
  }

  // Only show the floating showBtn on narrow screens to avoid overlapping
  // with the desktop header/nav. Visibility is controlled by JS so it works
  // consistently across pages that may set conflicting CSS.
  function updateShowBtnVisibility() {
    const isMobile = window.innerWidth <= 900;
    try {
      if (!showBtn) return;
      const asideEl = document.querySelector('.lessons-aside');
      const asideExists = !!asideEl;
      const asideHidden = asideEl ? asideEl.classList.contains('hidden') : false;

      if (isMobile) {
        // show when aside is hidden on mobile
        if (asideHidden) {
          // ensure visible and positioned
          showBtn.style.setProperty('display', 'flex', 'important');
          positionShowBtn();
        } else {
          showBtn.style.setProperty('display', 'none', 'important');
        }
      } else {
        // On desktop: allow the button to appear only on pages that include
        // a lessons-aside and only when it's hidden. This lets lesson.html
        // and quiz.html show the button on desktop while other pages keep it hidden.
        if (asideExists && asideHidden) {
          // force visible on desktop for pages with an aside
          showBtn.style.setProperty('display', 'flex', 'important');
          positionShowBtn();
          // ensure it's above everything
          showBtn.style.setProperty('z-index', '2147483647', 'important');
          showBtn.style.setProperty('pointer-events', 'auto', 'important');
        } else {
          showBtn.style.setProperty('display', 'none', 'important');
        }
      }
    } catch (err) {
      // ignore for pages without aside
    }
  }

  // run on load and on resize
  updateShowBtnVisibility();
  window.addEventListener('resize', () => { updateShowBtnVisibility(); });

  // Ensure there's a backdrop element we can toggle on mobile
  let backdrop = document.querySelector('.aside-backdrop');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.className = 'aside-backdrop';
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.appendChild(backdrop);
  }
  backdrop.addEventListener('click', (e) => { hideAside(); });

  // Compute header/nav heights and write them to CSS variables so the aside
  // padding calculation matches actual top bars instead of hardcoded values.
  function setLayoutVars() {
    const header = document.querySelector('.site-header');
    const nav = document.querySelector('.main-navigation');
    const headerH = header ? Math.round(header.getBoundingClientRect().height) : 80;
    const navH = nav ? Math.round(nav.getBoundingClientRect().height) : 0;
    document.documentElement.style.setProperty('--site-header-height', headerH + 'px');
    document.documentElement.style.setProperty('--main-navigation-height', navH + 'px');
  }
  
  // Position the floating show button with pixel-accurate top/right and z-index
  // This avoids stacking-context issues where CSS-only positioning could leave
  // the button underneath the header. We still defer visibility to updateShowBtnVisibility().
  function positionShowBtn() {
    if (!showBtn) return;
    const header = document.querySelector('.site-header');
    const nav = document.querySelector('.main-navigation');
    const headerH = header ? Math.round(header.getBoundingClientRect().height) : 80;
    const navH = nav ? Math.round(nav.getBoundingClientRect().height) : 0;
    const extraGap = 30; // extra px gap below header+nav
    const topPx = headerH + navH + extraGap;
    // apply inline styles so they win over CSS stacking issues
    showBtn.style.position = 'fixed';
    showBtn.style.right = '18px';
    showBtn.style.top = topPx + 'px';
    showBtn.style.zIndex = '2147483647';
    showBtn.style.pointerEvents = 'auto';

    // Ensure desktop shows compact circular button while mobile keeps pill-shaped
    const isMobile = window.innerWidth <= 900;
    const label = showBtn.querySelector('.aside-show-label');
    const svg = showBtn.querySelector('svg');

    if (isMobile) {
      // mobile: pill-style button with label
      showBtn.style.width = '';
      showBtn.style.minWidth = '56px';
      showBtn.style.maxWidth = '';
      showBtn.style.height = '44px';
      showBtn.style.padding = '0 10px';
      showBtn.style.borderRadius = '10px';
      showBtn.style.display = 'flex';
      if (label) label.style.display = 'inline-block';
      if (svg) { svg.style.width = '18px'; svg.style.height = '18px'; }
    } else {
      // desktop: compact circular button, remove/hide label to avoid widening
      showBtn.style.width = '44px';
      showBtn.style.minWidth = '44px';
      showBtn.style.maxWidth = '44px';
      showBtn.style.height = '44px';
      showBtn.style.padding = '0';
      showBtn.style.borderRadius = '50%';
      showBtn.style.display = 'flex';
      if (label) label.style.display = 'none';
      if (svg) { svg.style.width = '18px'; svg.style.height = '18px'; }
    }
  }
  // set on load and on resize
  setLayoutVars();
  positionShowBtn();
  let _resizeTimer = null;
  window.addEventListener('resize', () => { clearTimeout(_resizeTimer); _resizeTimer = setTimeout(setLayoutVars, 120); });
  window.addEventListener('resize', () => { clearTimeout(_resizeTimer); _resizeTimer = setTimeout(() => { setLayoutVars(); positionShowBtn(); }, 120); });
  // ensure visibility/resizing logic runs after reflow
  window.addEventListener('resize', () => { updateShowBtnVisibility(); });

    // Create hide button inside aside header
    const asideHeader = aside && aside.querySelector('.aside-header');
    let hideBtn;
    if (asideHeader && !asideHeader.querySelector('.aside-hide-btn')) {
      hideBtn = document.createElement('button');
      hideBtn.className = 'aside-hide-btn';
      hideBtn.type = 'button';
      hideBtn.setAttribute('aria-label', 'Hide sidebar');
      hideBtn.setAttribute('aria-expanded', 'true');
      hideBtn.title = 'Hide sidebar';
      if (aside && aside.id) hideBtn.setAttribute('aria-controls', aside.id);
      hideBtn.innerHTML = '<span class="aside-hide-label" style="margin-right:8px">Hide</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="18" height="18"><polyline points="9 6 15 12 9 18"></polyline></svg>';
      // place it to the right of the header (append)
      asideHeader.style.position = asideHeader.style.position || 'relative';
      asideHeader.appendChild(hideBtn);

      // click hides aside and moves focus to show button for discoverability
      hideBtn.addEventListener('click', (e)=>{
        e.stopPropagation();
        hideAside();
        // move focus to the show button when hidden
        showBtn && showBtn.focus();
      });

      // keyboard: Enter / Space hide aside
      hideBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          hideAside();
          showBtn && showBtn.focus();
        }
      });
    }

  function hideAside() {
    if (!aside) return;
    aside.classList.add('hidden');
    mainContainer && mainContainer.classList.add('fullwidth');
    // let updateShowBtnVisibility control showBtn visibility instead of forcing inline styles
    showBtn && showBtn.setAttribute('aria-expanded', 'true');
    // if there's a hideBtn inside aside, update its aria state
    const hideB = aside.querySelector('.aside-hide-btn');
    if (hideB) hideB.setAttribute('aria-expanded', 'false');
    // remove body state so backdrop hides
    document.body.classList.remove('aside-open');
    updateShowBtnVisibility();
  }

  function showAside() {
    if (!aside) return;
    aside.classList.remove('hidden');
    mainContainer && mainContainer.classList.remove('fullwidth');
    // let updateShowBtnVisibility control showBtn visibility instead of forcing inline styles
    showBtn && showBtn.setAttribute('aria-expanded', 'false');
    // focus the first interactive element inside aside (hide button if present)
    const hideB = aside.querySelector('.aside-hide-btn');
    if (hideB) { hideB.setAttribute('aria-expanded', 'true'); hideB.focus(); }
    // mark body so backdrop shows
    document.body.classList.add('aside-open');
    updateShowBtnVisibility();
  }

  showBtn.addEventListener('click', showAside);

  asideItems.forEach(item => {
    item.addEventListener('click', function(e){
      // allow normal click behaviour (e.g., anchors) then hide aside
      setTimeout(hideAside, 180);
    });
  });

  // Hide aside on initial load (user will click Show to open). This makes
  // the UI start focused on content and is consistent across screen sizes.
  // If you prefer only mobile auto-hide, change this to window.innerWidth <= 900.
  hideAside();

  // Accessibility: allow Esc to reopen the aside if hidden
  window.addEventListener('keydown', (e)=>{
    if (e.key === 'Escape') showAside();
  });
})();
