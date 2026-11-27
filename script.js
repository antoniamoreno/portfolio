/* =========================================================
   Antonia Moreno — Portfolio landing
   Shared by the landing and the project pages.
   ========================================================= */

// 1. Links that are not ready yet (About, Playground, CV, LinkedIn) do nothing when clicked.
document.querySelectorAll('[aria-disabled="true"]').forEach((link) => {
  link.addEventListener('click', (event) => event.preventDefault());
});

// 2. Respect "reduce motion": if the visitor prefers less motion, pause the cover video.
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const videos = document.querySelectorAll('.cover-video');

function applyMotionPreference() {
  videos.forEach((video) => {
    if (reduceMotion.matches) {
      video.pause();
    } else {
      video.play().catch(() => { /* autoplay blocked or no video file yet: the poster image stays visible */ });
    }
  });
}
applyMotionPreference();
reduceMotion.addEventListener('change', applyMotionPreference);


// 3. Scroll reveal (GSAP + ScrollTrigger, "stagger items in on scroll")
//    Projects, images and texts fade in and rise a little as they enter the screen,
//    one after another. Scrolling back up hides them again so they replay.
//    Tweak the feel here: DISTANCE (px), DURATION (s), STAGGER (s between items).
const DISTANCE = 40;
const DURATION = 0.9;
const STAGGER = 0.12;

function initScrollReveal() {
  // No GSAP (offline) or "reduce motion" on: keep everything visible, no animation.
  if (!window.gsap || !window.ScrollTrigger || reduceMotion.matches) return;
  gsap.registerPlugin(ScrollTrigger);

  const items = gsap.utils.toArray([
    '.project',            // landing: project cards
    '.case-intro > *',     // project pages: title, facts, description
    '.media',              // project pages: images and videos
    '.case-text',          // project pages: text blocks
    '.case-caption',
    '.concert-band img',
    '.case-next',          // end of the page: PREV · Let's work together · NEXT
    '.case-pager',         // (animated as one block so the last items always appear)
    '.about-section'       // about page: sheet sections
  ].join(', '));
  if (!items.length) return;

  // Only opacity + position: hidden items can still receive keyboard focus.
  gsap.set(items, { opacity: 0, y: DISTANCE });

  ScrollTrigger.batch(items, {
    start: 'top 92%',
    onEnter: (batch) => gsap.to(batch, {
      opacity: 1, y: 0, duration: DURATION, ease: 'power3.out', stagger: STAGGER, overwrite: true
    }),
    onLeaveBack: (batch) => gsap.to(batch, {
      opacity: 0, y: DISTANCE, duration: 0.4, ease: 'power1.in', overwrite: true
    })
  });

  // Images and videos change the page height when they finish loading.
  window.addEventListener('load', () => ScrollTrigger.refresh());
}
initScrollReveal();


// 4. Contact window ("Let's work together")
//    Every link with data-contact opens it. Without JavaScript those links still open the email app.
const EMAIL = 'anto.moreno.c@gmail.com';

function initContactDialog() {
  const triggers = document.querySelectorAll('[data-contact]');
  if (!triggers.length || typeof HTMLDialogElement === 'undefined') return;

  const dialog = document.createElement('dialog');
  dialog.className = 'contact-dialog';
  dialog.setAttribute('aria-labelledby', 'contact-title');
  dialog.setAttribute('tabindex', '-1');
  dialog.style.outline = 'none';
  dialog.innerHTML = `
    <div class="contact-panel">
      <button type="button" class="contact-close" aria-label="Close">Close ×</button>
      <p class="contact-eyebrow">Contact</p>
      <h2 id="contact-title" class="contact-title">Let’s work together</h2>
      <a class="contact-email" href="mailto:${EMAIL}">${EMAIL}</a>
      <div class="contact-actions">
        <button type="button" class="contact-btn contact-btn--primary" data-copy>Copy email</button>
        <a class="contact-btn" href="mailto:${EMAIL}">Send email<svg class="contact-arrow" width="11" height="11" viewBox="0 0 11 11" aria-hidden="true" style="margin-left:8px;flex:none"><path d="M2 9L9 2M3.5 2H9v5.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a>
        <a class="contact-btn" href="https://www.linkedin.com/in/antonia-moreno-c" target="_blank" rel="noopener">LinkedIn<svg class="contact-arrow" width="11" height="11" viewBox="0 0 11 11" aria-hidden="true" style="margin-left:8px;flex:none"><path d="M2 9L9 2M3.5 2H9v5.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></a>
      </div>
      <p class="contact-status" role="status" aria-live="polite"></p>
    </div>`;
  document.body.appendChild(dialog);

  const copyBtn = dialog.querySelector('[data-copy]');
  const status = dialog.querySelector('.contact-status');
  let resetTimer;

  triggers.forEach((link) => link.addEventListener('click', (event) => {
    event.preventDefault();
    status.textContent = '';
    copyBtn.textContent = 'Copy email';
    dialog.showModal();
    dialog.focus();   // start on the window itself, so no button looks pre-selected on the phone
  }));

  dialog.querySelector('.contact-close').addEventListener('click', () => dialog.close());
  // Click on the dark area around the window closes it (Esc also works).
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });

  copyBtn.addEventListener('click', async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(EMAIL);
      copied = true;
    } catch (error) {
      // Older browsers / file:// pages: copy through a hidden text field.
      const field = document.createElement('textarea');
      field.value = EMAIL;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      dialog.appendChild(field);
      field.select();
      copied = document.execCommand('copy');
      field.remove();
    }
    copyBtn.textContent = copied ? 'Copied \u2713\uFE0E' : 'Copy email';
    status.textContent = copied ? 'Email copied to clipboard' : 'Select the email above to copy it';
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => { copyBtn.textContent = 'Copy email'; status.textContent = ''; }, 2500);
  });
}
initContactDialog();


// 5. Playground: the note at the bottom left shows the details of the image under the cursor / focused.
function initPlaygroundNote() {
  const detail = document.querySelector('.pg-note-detail');
  if (!detail) return;
  const show = (text) => { detail.textContent = text; };
  document.querySelectorAll('.pg-item').forEach((item) => {
    item.addEventListener('mouseenter', () => show(item.dataset.caption));
    item.addEventListener('focus', () => show(item.dataset.caption));
    item.addEventListener('mouseleave', () => show(detail.dataset.default));
    item.addEventListener('blur', () => show(detail.dataset.default));
  });
}
initPlaygroundNote();

