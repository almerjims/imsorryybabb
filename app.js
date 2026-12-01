(() => {
  'use strict';

  const STORAGE_KEY = 'pressed_botanical_apology_v4';

  // Spacious two-sided default letter split comfortably across Front (Page I) & Back (Page II)
  const DEFAULT_STATE = {
    recipient: 'Blanch',
    date: 'December 2nd',
    showNervous: false,
    nervous: 'I tried to think of a clever way to start this',
    salutation: 'Bab<3,',
    body: [
      "I've been reflecting sa akong actions and about what happened pag niagi, and in so many other situations na I know I've been repeating many times na. I hate knowing na I hurt you bab. Dili to nimo deserve and there's no excuse for how I acted.",
      "I'll take full accountability for how I treated you, and I'm truly sorry for letting you down. I hope tagaan pa ko nimog chance to prove na sincere ako sorry, not just through words but also through my actions. I'll try to be better cause I know words are empty (bisan kapila pa ko mu sorry nimo) unless they're proven through action. You mean a lot to me bab, and the last thing I ever want is ma feel nimo na unheard, dili appreciated, or wala gi sabot."
    ].join('\n\n'),
    bodyBack: [
      "Looking back, na realize naho na I let my frustration get the better of me instead of just listening to you and handling it calmly. I wasn't patient and understanding sa imo side bab. Wholeheartedly, I realize na sala to naho tanan and wala jyd kay sala ato. You even made time bisan unsa ka ka busy para mag date ta, nya sa ka baga sa ako nawong ni reklamo pa ko na wala na kay time sa akoa.",
      "Magpaubos ko sa akong kaugalingon, unta mapasaylo pa ko nimo. Moving forward bab, I'll do my best to change and be a more respectful and understanding bf, if you give me a chance to prove it. You don't have to rush and say na okay na tanan. Take your time, and whenever you're ready na to speak to me, naa ra ko."
    ].join('\n\n'),
    signoff: 'I love you always.',
    sender: 'Almer',
    ps: 'P.S. nag order ko og cake and your favorite food for you. Even if you still want to be a mad at me, atleast ma busog ka hehe',
    paper: 'cotton',
    ink: 'walnut',
    font: 'caveat',
    ruled: true,
    candlelight: false
  };

  // ==========================================
  // SMART TWO-PAGE BALANCER (Splits crowded text naturally across Front & Back)
  // ==========================================
  function balanceAcrossTwoPages(frontRaw, backRaw = '') {
    const combined = [frontRaw, backRaw]
      .map((s) => (s || '').trim())
      .filter(Boolean)
      .join('\n\n');

    if (!combined) {
      return { front: '', back: '' };
    }

    const paragraphs = combined
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    // Multiple paragraphs: keep Front slightly lighter (~45% of total chars) so Page I breathes around the flowers
    if (paragraphs.length >= 2) {
      const totalLen = paragraphs.reduce((acc, p) => acc + p.length, 0);
      const targetFrontLen = totalLen * 0.46;
      let frontList = [];
      let backList = [];
      let running = 0;

      paragraphs.forEach((p, idx) => {
        if (idx === 0 || (running + p.length * 0.6 <= targetFrontLen && idx < paragraphs.length - 1)) {
          frontList.push(p);
          running += p.length;
        } else {
          backList.push(p);
        }
      });

      if (backList.length === 0 && frontList.length > 1) {
        backList.push(frontList.pop());
      }

      return {
        front: frontList.join('\n\n'),
        back: backList.join('\n\n')
      };
    }

    // Single long paragraph: split at a natural sentence boundary near 48%
    const single = paragraphs[0];
    if (single.length <= 260) {
      return { front: single, back: '' };
    }

    const sentences = single.match(/[^.!?]+[.!?]+(\s+|$)|[^.!?]+$/g) || [single];
    if (sentences.length >= 2) {
      const target = single.length * 0.48;
      let frontStr = '';
      let backStr = '';
      sentences.forEach((s, idx) => {
        if (idx === 0 || (frontStr.length + s.length * 0.55 <= target && idx < sentences.length - 1)) {
          frontStr += s;
        } else {
          backStr += s;
        }
      });
      return { front: frontStr.trim(), back: backStr.trim() };
    }

    return { front: single, back: '' };
  }

  // ==========================================
  // PROCEDURAL WEB AUDIO FOLEY
  // ==========================================
  class PaperFoley {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playWaxPop() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(410, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.12);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.15, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.14);

      setTimeout(() => this.playPaperRustle(0.28, 920), 85);
    }

    playPaperRustle(duration = 0.22, centerFreq = 1050) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const sampleCount = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);

      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < sampleCount; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        const env = Math.sin((i / sampleCount) * Math.PI);
        data[i] = (b0 + b1 + b2 + white * 0.04) * env;
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(centerFreq, now);
      filter.Q.setValueAtTime(1.1, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);
    }

    playSealConfirm() {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const chime = ctx.createOscillator();
      const chimeGain = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(523.25, now);
      chime.frequency.setValueAtTime(659.25, now + 0.1);
      chimeGain.gain.setValueAtTime(0.001, now);
      chimeGain.gain.linearRampToValueAtTime(0.075, now + 0.04);
      chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      chime.connect(chimeGain).connect(ctx.destination);
      chime.start(now);
      chime.stop(now + 0.43);
    }
  }

  const foley = new PaperFoley();

  // ==========================================
  // URL SHARE ENCODING / DECODING (Compact & Chat-Safe!)
  // ==========================================
  function encodeLetterToHash(st) {
    const compact = {
      r: st.recipient,
      d: st.date,
      sn: st.showNervous ? 1 : 0,
      n: st.nervous,
      s: st.salutation,
      b: st.body,
      bb: st.bodyBack,
      so: st.signoff,
      se: st.sender,
      ps: st.ps,
      pa: st.paper,
      in: st.ink,
      fo: st.font,
      ru: st.ruled ? 1 : 0,
      cl: st.candlelight ? 1 : 0
    };
    const bytes = new TextEncoder().encode(JSON.stringify(compact));
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeLetterFromHash(hashStr) {
    try {
      const match = hashStr.match(/[#&?]l=([A-Za-z0-9\-_]+)/);
      if (!match) return null;
      let b64 = match[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const binary = atob(b64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const p = JSON.parse(new TextDecoder().decode(bytes));

      // Support older links without bb by balancing automatically
      let frontBody = p.b ?? DEFAULT_STATE.body;
      let backBody = p.bb;
      if (backBody === undefined) {
        const split = balanceAcrossTwoPages(frontBody);
        frontBody = split.front;
        backBody = split.back;
      }

      return {
        recipient: p.r ?? DEFAULT_STATE.recipient,
        date: p.d ?? DEFAULT_STATE.date,
        showNervous: p.sn !== undefined ? Boolean(p.sn) : DEFAULT_STATE.showNervous,
        nervous: p.n ?? DEFAULT_STATE.nervous,
        salutation: p.s ?? DEFAULT_STATE.salutation,
        body: frontBody,
        bodyBack: backBody,
        signoff: p.so ?? DEFAULT_STATE.signoff,
        sender: p.se ?? DEFAULT_STATE.sender,
        ps: p.ps ?? DEFAULT_STATE.ps,
        paper: p.pa ?? DEFAULT_STATE.paper,
        ink: p.in ?? DEFAULT_STATE.ink,
        font: p.fo ?? DEFAULT_STATE.font,
        ruled: p.ru !== undefined ? Boolean(p.ru) : DEFAULT_STATE.ruled,
        candlelight: p.cl !== undefined ? Boolean(p.cl) : DEFAULT_STATE.candlelight
      };
    } catch {
      return null;
    }
  }

  // ==========================================
  // STATE INITIALIZATION (Preserves & Migrates Saved Drafts Safely!)
  // ==========================================
  const bakedRecipientState = window.__BAKED_RECIPIENT_LETTER__ || null;
  const sharedFromUrl = decodeLetterFromHash(window.location.hash || window.location.search);
  const isStudioMode = /[?&]studio=1/i.test(window.location.search);
  const isSharedRecipientView = !isStudioMode;

  let state = { ...DEFAULT_STATE };
  if (bakedRecipientState) {
    state = { ...DEFAULT_STATE, ...bakedRecipientState };
  } else if (sharedFromUrl) {
    state = sharedFromUrl;
  } else {
    try {
      const savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) {
        const savedObj = JSON.parse(savedRaw);
        // Migrate prior single-page draft smoothly across Front & Back so zero words are lost!
        if (savedObj.bodyBack === undefined && typeof savedObj.body === 'string') {
          const split = balanceAcrossTwoPages(savedObj.body);
          savedObj.body = split.front;
          savedObj.bodyBack = split.back;
        }
        state = { ...DEFAULT_STATE, ...savedObj };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      }
    } catch {
      // Ignore storage errors
    }
  }

  let isOpened = false;
  let isBackSide = false;
  let isAnimating = false;
  let lastFocusedOpener = null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ==========================================
  // DOM REFERENCES
  // ==========================================
  const el = {
    body: document.body,
    srAnnouncer: document.getElementById('sr-announcer'),
    headerRecipient: document.getElementById('header-recipient-name'),
    creatorControls: document.getElementById('creator-controls'),
    previewBanner: document.getElementById('preview-banner'),
    exitPreviewBtn: document.getElementById('exit-preview-btn'),

    soundToggleBtn: document.getElementById('sound-toggle-btn'),
    iconSoundOn: document.getElementById('icon-sound-on'),
    iconSoundOff: document.getElementById('icon-sound-off'),

    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    iconSun: document.getElementById('icon-sun'),
    iconMoon: document.getElementById('icon-moon'),

    envelopeStage: document.getElementById('envelope-stage'),
    envelopeCard: document.getElementById('envelope-card'),
    envelopeFlap: document.getElementById('envelope-flap'),
    envelopeSprig: document.getElementById('envelope-sprig'),
    envelopePeekSheet: document.getElementById('envelope-peeking-sheet'),
    waxSealBtn: document.getElementById('wax-seal-btn'),
    envelopeRecipient: document.getElementById('envelope-recipient'),
    peekSalutation: document.getElementById('peek-salutation'),

    letterStage: document.getElementById('letter-stage'),
    repackEnvelopeBtn: document.getElementById('repack-envelope-btn'),
    flipLetterBtn: document.getElementById('flip-letter-btn'),
    flipBtnLabel: document.getElementById('flip-btn-label'),
    flipIcon: document.getElementById('flip-icon'),
    sideIndicatorText: document.getElementById('side-indicator-text'),
    sideDot: document.getElementById('side-dot'),

    letterTiltRig: document.getElementById('letter-tilt-rig'),
    letterFlipCard: document.getElementById('letter-flip-card'),
    letterFront: document.getElementById('letter-front'),
    letterBack: document.getElementById('letter-back'),

    letterDate: document.getElementById('letter-date'),
    nervousWrap: document.getElementById('nervous-line-wrap'),
    letterNervous: document.getElementById('letter-nervous'),
    letterSalutation: document.getElementById('letter-salutation'),
    letterBodyFrontContainer: document.getElementById('letter-body-front-container'),

    letterBodyBackContainer: document.getElementById('letter-body-back-container'),
    letterSignoff: document.getElementById('letter-signoff'),
    letterSender: document.getElementById('letter-sender'),
    letterPsWrap: document.getElementById('letter-ps-wrap'),
    letterPs: document.getElementById('letter-ps'),

    openWriterBtn: document.getElementById('open-writer-btn'),
    openQrBtn: document.getElementById('open-qr-btn'),
    quickShareBtn: document.getElementById('quick-share-btn'),
    qrModalRoot: document.getElementById('qr-modal-root'),
    qrModalBackdrop: document.getElementById('qr-modal-backdrop'),
    closeQrBtn: document.getElementById('close-qr-btn'),
    qrLocalhostNotice: document.getElementById('qr-localhost-notice'),
    qrUrlInput: document.getElementById('qr-url-input'),
    qrCardCanvas: document.getElementById('qr-card-canvas'),
    downloadQrPngBtn: document.getElementById('download-qr-png-btn'),
    drawerRoot: document.getElementById('writer-drawer-root'),
    drawerBackdrop: document.getElementById('drawer-backdrop'),
    drawerPanel: document.getElementById('drawer-panel'),
    closeWriterBtn: document.getElementById('close-writer-btn'),
    tabBtnWords: document.getElementById('tab-btn-words'),
    tabBtnStyle: document.getElementById('tab-btn-style'),
    tabPanelWords: document.getElementById('tab-panel-words'),
    tabPanelStyle: document.getElementById('tab-panel-style'),

    inputRecipient: document.getElementById('input-recipient'),
    inputDate: document.getElementById('input-date'),
    inputShowNervous: document.getElementById('input-show-nervous'),
    inputNervous: document.getElementById('input-nervous'),
    inputSalutation: document.getElementById('input-salutation'),
    inputBody: document.getElementById('input-body'),
    inputBodyBack: document.getElementById('input-body-back'),
    autoBalanceBtn: document.getElementById('auto-balance-btn'),
    inputSignoff: document.getElementById('input-signoff'),
    inputSender: document.getElementById('input-sender'),
    inputPs: document.getElementById('input-ps'),
    inputRuled: document.getElementById('input-ruled'),
    resetDefaultBtn: document.getElementById('reset-default-btn'),
    previewRecipientBtn: document.getElementById('preview-recipient-btn'),
    exportHtmlBtn: document.getElementById('export-html-btn'),
    drawerShareBtn: document.getElementById('drawer-share-btn'),

    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message')
  };

  // ==========================================
  // HELPERS & RENDERING
  // ==========================================
  function announce(msg) {
    if (!el.srAnnouncer) return;
    el.srAnnouncer.textContent = '';
    requestAnimationFrame(() => {
      el.srAnnouncer.textContent = msg;
    });
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toastMessage.textContent = msg;
    el.toast.classList.remove('opacity-0', 'translate-y-3');
    el.toast.classList.add('opacity-100', 'translate-y-0');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.add('opacity-0', 'translate-y-3');
      el.toast.classList.remove('opacity-100', 'translate-y-0');
    }, 3400);
  }

  function saveDraft() {
    if (isSharedRecipientView) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }

  function renderParagraphsInto(containerEl, rawText) {
    containerEl.innerHTML = '';
    const paragraphs = (rawText || '')
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const jitterClasses = ['handwritten-p-1', 'handwritten-p-2', 'handwritten-p-3'];
    paragraphs.forEach((paraText, idx) => {
      const p = document.createElement('p');
      p.className = jitterClasses[idx % jitterClasses.length];
      p.textContent = paraText;
      containerEl.appendChild(p);
    });
    containerEl.classList.toggle('hidden', paragraphs.length === 0);
  }

  function renderState() {
    el.body.dataset.paper = state.paper;
    el.body.dataset.ink = state.ink;
    el.body.dataset.font = state.font;
    el.body.classList.toggle('theme-candlelight', Boolean(state.candlelight));
    el.letterFlipCard.classList.toggle('letter-ruled', Boolean(state.ruled));

    el.themeToggleBtn.setAttribute('aria-pressed', String(Boolean(state.candlelight)));
    el.iconSun.classList.toggle('hidden', Boolean(state.candlelight));
    el.iconMoon.classList.toggle('hidden', !state.candlelight);

    const recipientClean = state.recipient.trim() || 'my love';
    el.headerRecipient.textContent = recipientClean;
    el.envelopeRecipient.textContent = recipientClean;
    el.peekSalutation.textContent = state.salutation || `My dearest ${recipientClean},`;
    document.title = `A Handwritten Letter for ${recipientClean}`;

    // Front Side (Page I)
    el.letterDate.textContent = state.date;
    if (state.showNervous && state.nervous.trim()) {
      el.nervousWrap.classList.remove('hidden');
      el.letterNervous.textContent = state.nervous;
    } else {
      el.nervousWrap.classList.add('hidden');
    }

    el.letterSalutation.textContent = state.salutation;
    renderParagraphsInto(el.letterBodyFrontContainer, state.body);

    // Back Side (Page II: Continuation + Sign-Off + P.S. Only)
    renderParagraphsInto(el.letterBodyBackContainer, state.bodyBack);
    el.letterSignoff.textContent = state.signoff;
    el.letterSender.textContent = state.sender;

    if (state.ps && state.ps.trim()) {
      el.letterPsWrap.classList.remove('hidden');
      el.letterPs.textContent = state.ps;
    } else {
      el.letterPsWrap.classList.add('hidden');
    }

    // Active Style Pickers
    document.querySelectorAll('[data-font-choice]').forEach((btn) => {
      const active = btn.dataset.fontChoice === state.font;
      btn.classList.toggle('border-[#8f2432]', active);
      btn.classList.toggle('ring-2', active);
      btn.classList.toggle('ring-[#8f2432]/20', active);
      btn.classList.toggle('border-stone-200', !active);
    });

    document.querySelectorAll('[data-paper-choice]').forEach((btn) => {
      const active = btn.dataset.paperChoice === state.paper;
      btn.classList.toggle('border-[#8f2432]', active);
      btn.classList.toggle('ring-2', active);
      btn.classList.toggle('ring-[#8f2432]/20', active);
      btn.classList.toggle('border-stone-200', !active);
    });

    document.querySelectorAll('[data-ink-choice]').forEach((btn) => {
      const active = btn.dataset.inkChoice === state.ink;
      btn.classList.toggle('border-[#8f2432]', active);
      btn.classList.toggle('ring-2', active);
      btn.classList.toggle('ring-[#8f2432]/20', active);
      btn.classList.toggle('border-stone-200', !active);
    });
  }

  function populateFormInputs() {
    el.inputRecipient.value = state.recipient;
    el.inputDate.value = state.date;
    el.inputShowNervous.checked = Boolean(state.showNervous);
    el.inputNervous.value = state.nervous;
    el.inputSalutation.value = state.salutation;
    el.inputBody.value = state.body;
    el.inputBodyBack.value = state.bodyBack;
    el.inputSignoff.value = state.signoff;
    el.inputSender.value = state.sender;
    el.inputPs.value = state.ps;
    el.inputRuled.checked = Boolean(state.ruled);
  }

  if (isSharedRecipientView) {
    el.creatorControls.classList.add('hidden');
    el.creatorControls.classList.remove('flex');
  } else {
    el.creatorControls.classList.remove('hidden');
    el.creatorControls.classList.add('flex');
  }

  // ==========================================
  // GSAP CHOREOGRAPHY: UNSEAL ENVELOPE & 3D FLIP
  // ==========================================
  function syncSideUI(backActive) {
    isBackSide = backActive;
    el.letterFlipCard.classList.toggle('is-back-active', backActive);
    el.letterFront.setAttribute('aria-hidden', String(backActive));
    el.letterBack.setAttribute('aria-hidden', String(!backActive));

    el.letterFront.querySelectorAll('button').forEach((b) => {
      b.tabIndex = backActive ? -1 : 0;
    });
    el.letterBack.querySelectorAll('button').forEach((b) => {
      b.tabIndex = backActive ? 0 : -1;
    });

    el.sideIndicatorText.textContent = backActive ? 'Back · Page II' : 'Front · Page I';
    el.sideDot.className = backActive
      ? 'w-2 h-2 rounded-full bg-[#c89d4c] transition-colors'
      : 'w-2 h-2 rounded-full bg-[#8f2432] transition-colors';
    el.flipBtnLabel.textContent = backActive ? 'Turn to Front (Page I)' : 'Turn Over (Page II)';
    el.flipIcon.style.transform = backActive ? 'rotate(-180deg)' : 'rotate(0deg)';
  }

  function openEnvelope() {
    if (isOpened || isAnimating) return;
    isAnimating = true;
    foley.playWaxPop();

    const finishOpen = () => {
      el.envelopeStage.classList.add('hidden');
      isOpened = true;
      isAnimating = false;
      announce(`Opened handwritten letter for ${state.recipient}. Showing front page.`);
      el.flipLetterBtn.focus({ preventScroll: true });
    };

    if (prefersReducedMotion.matches || typeof gsap === 'undefined') {
      el.letterStage.classList.remove('hidden');
      el.letterStage.classList.add('flex');
      syncSideUI(false);
      finishOpen();
      return;
    }

    const tl = gsap.timeline({ onComplete: finishOpen });

    tl.to(el.waxSealBtn, {
      scale: 1.16,
      rotation: -12,
      duration: 0.16,
      ease: 'back.out(2)'
    })
      .to(
        [el.waxSealBtn, el.envelopeSprig],
        {
          y: 34,
          autoAlpha: 0,
          rotation: 16,
          duration: 0.25,
          ease: 'power2.in'
        },
        '>-0.02'
      )
      .to(
        el.envelopeFlap,
        {
          rotationX: 176,
          duration: 0.48,
          ease: 'power2.inOut',
          onStart: () => {
            el.envelopeFlap.style.zIndex = '1';
          }
        },
        '-=0.08'
      )
      .to(
        el.envelopePeekSheet,
        {
          y: -96,
          scale: 1.03,
          duration: 0.46,
          ease: 'power2.out'
        },
        '-=0.22'
      )
      .to(el.envelopeStage, {
        autoAlpha: 0,
        y: 22,
        duration: 0.28,
        ease: 'power2.in'
      })
      .call(() => {
        el.letterStage.classList.remove('hidden');
        el.letterStage.classList.add('flex');
        syncSideUI(false);
        gsap.set(el.letterFlipCard, { rotationY: 0, scale: 0.94, y: 28, autoAlpha: 0 });
      })
      .to(el.letterFlipCard, {
        autoAlpha: 1,
        scale: 1,
        y: 0,
        duration: 0.56,
        ease: 'back.out(1.22)',
        clearProps: 'y,scale,opacity,visibility'
      });
  }

  function repackEnvelope() {
    if (!isOpened || isAnimating) return;
    isAnimating = true;
    foley.playPaperRustle(0.2, 850);

    const finishRepack = () => {
      el.letterStage.classList.add('hidden');
      el.letterStage.classList.remove('flex');
      el.envelopeStage.classList.remove('hidden');

      if (typeof gsap !== 'undefined') {
        gsap.set(
          [el.envelopeStage, el.waxSealBtn, el.envelopeSprig, el.envelopeFlap, el.envelopePeekSheet],
          { clearProps: 'all' }
        );
        gsap.set(el.letterFlipCard, { rotationY: 0 });
      }
      el.envelopeFlap.style.zIndex = '4';
      syncSideUI(false);
      isOpened = false;
      isAnimating = false;
      announce('Resealed letter inside the botanical envelope.');
      el.waxSealBtn.focus({ preventScroll: true });
    };

    if (prefersReducedMotion.matches || typeof gsap === 'undefined') {
      finishRepack();
      return;
    }

    gsap.to(el.letterFlipCard, {
      scale: 0.93,
      y: 20,
      autoAlpha: 0,
      duration: 0.26,
      ease: 'power2.in',
      onComplete: () => {
        gsap.set(el.letterFlipCard, { clearProps: 'scale,y,opacity,visibility' });
        finishRepack();
        gsap.from(el.envelopeCard, {
          scale: 0.95,
          autoAlpha: 0,
          duration: 0.35,
          ease: 'power2.out'
        });
      }
    });
  }

  function flipLetter(forceToBack) {
    if (!isOpened) return;
    const targetBack = typeof forceToBack === 'boolean' ? forceToBack : !isBackSide;
    const targetRotY = targetBack ? 180 : 0;

    foley.playPaperRustle(0.24, targetBack ? 1140 : 960);

    if (prefersReducedMotion.matches || typeof gsap === 'undefined') {
      syncSideUI(targetBack);
      if (typeof gsap !== 'undefined') {
        gsap.set(el.letterFlipCard, { rotationY: targetRotY, scale: 1 });
      } else {
        el.letterFlipCard.style.transform = `rotateY(${targetRotY}deg)`;
      }
      announce(targetBack ? 'Turned letter over to back page.' : 'Turned letter to front page.');
      return;
    }

    gsap.killTweensOf(el.letterFlipCard);
    let swapped = false;

    const tl = gsap.timeline({
      defaults: { overwrite: 'auto' },
      onUpdate: function () {
        const currentY = gsap.getProperty(el.letterFlipCard, 'rotationY');
        if (!swapped && ((targetBack && currentY >= 90) || (!targetBack && currentY <= 90))) {
          swapped = true;
          syncSideUI(targetBack);
        }
      },
      onComplete: () => {
        syncSideUI(targetBack);
        announce(targetBack ? 'Turned letter over to back page.' : 'Turned letter to front page.');
      }
    });

    tl.to(
      el.letterFlipCard,
      {
        scale: 1.035,
        y: -10,
        duration: 0.36,
        ease: 'power2.out'
      },
      0
    )
      .to(
        el.letterFlipCard,
        {
          rotationY: targetRotY,
          duration: 0.78,
          ease: 'power2.inOut'
        },
        0
      )
      .to(
        el.letterFlipCard,
        {
          scale: 1,
          y: 0,
          duration: 0.42,
          ease: 'power2.inOut'
        },
        0.36
      );
  }

  // ==========================================
  // DRAG-TO-FLIP & SUBTLE 3D POINTER TILT
  // ==========================================
  function setupInteractiveGestures() {
    if (typeof gsap === 'undefined') return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const rotXTo = gsap.quickTo(el.letterTiltRig, 'rotationX', { duration: 0.45, ease: 'power2.out' });
      const rotYTo = gsap.quickTo(el.letterTiltRig, 'rotationY', { duration: 0.45, ease: 'power2.out' });

      const onMove = (e) => {
        if (!isOpened) return;
        const rect = el.letterTiltRig.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        rotXTo(-ny * 4.5);
        rotYTo(nx * 5.5);
      };

      const onLeave = () => {
        rotXTo(0);
        rotYTo(0);
      };

      el.letterTiltRig.addEventListener('pointermove', onMove);
      el.letterTiltRig.addEventListener('pointerleave', onLeave);

      return () => {
        el.letterTiltRig.removeEventListener('pointermove', onMove);
        el.letterTiltRig.removeEventListener('pointerleave', onLeave);
        gsap.set(el.letterTiltRig, { rotationX: 0, rotationY: 0 });
      };
    });

    let dragStartX = 0;
    let dragStartY = 0;
    let baseRotY = 0;
    let pointerActive = false;
    let draggingHorizontally = false;

    el.letterFlipCard.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a, input, textarea')) return;
      pointerActive = true;
      draggingHorizontally = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      baseRotY = isBackSide ? 180 : 0;
    });

    window.addEventListener('pointermove', (e) => {
      if (!pointerActive || !isOpened || prefersReducedMotion.matches) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;

      if (!draggingHorizontally) {
        if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.25) {
          draggingHorizontally = true;
        } else if (Math.abs(dy) > 18) {
          pointerActive = false;
          return;
        } else {
          return;
        }
      }

      const deltaDeg = Math.max(-165, Math.min(165, (dx / 260) * 180));
      const previewRot = Math.max(-25, Math.min(205, baseRotY + (isBackSide ? deltaDeg : -deltaDeg)));
      syncSideUI(previewRot >= 90);
      gsap.set(el.letterFlipCard, { rotationY: previewRot, scale: 1.02 });
    });

    const finishPointer = (e) => {
      if (!pointerActive) return;
      pointerActive = false;
      if (!draggingHorizontally) return;

      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 58) {
        flipLetter(!isBackSide);
      } else {
        flipLetter(isBackSide);
      }
      draggingHorizontally = false;
    };

    window.addEventListener('pointerup', finishPointer);
    window.addEventListener('pointercancel', finishPointer);
  }

  // ==========================================
  // STUDIO DRAWER, LINK SHARING & STANDALONE HTML EXPORT
  // ==========================================
  function openDrawer() {
    lastFocusedOpener = document.activeElement;
    populateFormInputs();
    el.drawerRoot.classList.remove('hidden');
    requestAnimationFrame(() => {
      el.drawerBackdrop.classList.remove('opacity-0');
      el.drawerBackdrop.classList.add('opacity-100');
      el.drawerPanel.classList.remove('translate-x-full');
      el.drawerPanel.classList.add('translate-x-0');
      el.closeWriterBtn.focus();
    });
  }

  function closeDrawer() {
    el.drawerBackdrop.classList.add('opacity-0');
    el.drawerBackdrop.classList.remove('opacity-100');
    el.drawerPanel.classList.add('translate-x-full');
    el.drawerPanel.classList.remove('translate-x-0');
    setTimeout(() => {
      el.drawerRoot.classList.add('hidden');
      if (lastFocusedOpener && typeof lastFocusedOpener.focus === 'function') {
        lastFocusedOpener.focus();
      }
    }, 280);
  }

  function switchTab(which) {
    const isWords = which === 'words';
    el.tabBtnWords.setAttribute('aria-selected', String(isWords));
    el.tabBtnStyle.setAttribute('aria-selected', String(!isWords));

    el.tabBtnWords.className = isWords
      ? 'px-3.5 py-2.5 text-xs sm:text-sm font-bold border-b-2 border-[#8f2432] text-[#8f2432] cursor-pointer'
      : 'px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 border-transparent text-stone-600 hover:text-stone-900 cursor-pointer';
    el.tabBtnStyle.className = !isWords
      ? 'px-3.5 py-2.5 text-xs sm:text-sm font-bold border-b-2 border-[#8f2432] text-[#8f2432] cursor-pointer'
      : 'px-3.5 py-2.5 text-xs sm:text-sm font-semibold border-b-2 border-transparent text-stone-600 hover:text-stone-900 cursor-pointer';

    el.tabPanelWords.classList.toggle('hidden', !isWords);
    el.tabPanelStyle.classList.toggle('hidden', isWords);
  }

  async function copyRecipientShareLink() {
    const token = encodeLetterToHash(state);
    const baseUrl = window.location.href.split('#')[0].split('?')[0];
    const shareUrl = `${baseUrl}#l=${token}`;

    try {
      await navigator.clipboard.writeText(shareUrl);
      foley.playSealConfirm();
      showToast('Sealed recipient link copied!');
    } catch {
      window.prompt('Copy this sealed recipient link:', shareUrl);
    }
  }

  async function exportStandaloneRecipientHtml() {
    try {
      const [cssRes, jsRes, htmlRes] = await Promise.all([
        fetch('./styles.css').then((r) => r.text()),
        fetch('./app.js').then((r) => r.text()),
        fetch('./index.html').then((r) => r.text())
      ]);

      const bakedPayload = JSON.stringify(state).replace(/<\//g, '<\\/');
      const bundled = htmlRes
        .replace('<link rel="stylesheet" href="./styles.css" />', `<style>\n${cssRes}\n</style>`)
        .replace(
          '<script src="./app.js"></script>',
          `<script>window.__BAKED_RECIPIENT_LETTER__ = ${bakedPayload};</script>\n<script>\n${jsRes}\n</script>`
        );

      const blob = new Blob([bundled], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const slug = (state.recipient || 'you').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'you';
      a.href = url;
      a.download = `letter-for-${slug}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      foley.playSealConfirm();
      showToast(`Saved letter-for-${slug}.html!`);
    } catch {
      showToast('Open via http://127.0.0.1:4173 to download standalone HTML');
    }
  }

  function enterRecipientPreview() {
    closeDrawer();
    el.creatorControls.classList.add('hidden');
    el.previewBanner.classList.remove('hidden');
    if (isOpened) repackEnvelope();
    showToast('Recipient View — touch the gold-flecked wax seal!');
  }

  function exitRecipientPreview() {
    el.previewBanner.classList.add('hidden');
    el.creatorControls.classList.remove('hidden');
  }

  // ==========================================
  // PRINTABLE BOTANICAL QR GIFT TAG GENERATOR
  // ==========================================
  function isStateModifiedFromDefault() {
    return Object.keys(DEFAULT_STATE).some((k) => state[k] !== DEFAULT_STATE[k]);
  }

  function getSuggestedShareUrl() {
    const baseUrl = window.location.href.split('#')[0].split('?')[0];
    const isLocal = /localhost|127\.0\.0\.1|^file:/i.test(baseUrl);
    const publicBase = isLocal ? 'https://almerjims.github.io/imsorryybabb/' : baseUrl;
    if (isStateModifiedFromDefault()) {
      return `${publicBase}#l=${encodeLetterToHash(state)}`;
    }
    return publicBase;
  }

  function renderQrGiftCard(targetUrl) {
    const canvas = el.qrCardCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // 1. Cream Cotton Card Base
    ctx.fillStyle = '#fcf8f0';
    ctx.fillRect(0, 0, W, H);

    // Subtle double antique border
    ctx.strokeStyle = '#d9c6a5';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    ctx.strokeStyle = 'rgba(143, 36, 50, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    // 2. Top Botanical Wax Emblem
    ctx.save();
    ctx.translate(W / 2, 74);
    ctx.fillStyle = '#8f2432';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#efd79d';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#efd79d';
    ctx.font = '20px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('♥', 0, 1);
    ctx.restore();

    // 3. Recipient Heading
    const recName = state.recipient.trim() || 'You';
    ctx.fillStyle = '#36231e';
    ctx.font = 'italic 600 40px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`For ${recName}`, W / 2, 142);

    ctx.fillStyle = '#6b5446';
    ctx.font = '500 17px "Nunito", sans-serif';
    ctx.fillText('Scan with your phone camera to unseal your letter', W / 2, 176);

    // 4. Scannable QR Matrix
    const cleanUrl = (targetUrl || '').trim() || 'https://example.com';
    if (typeof window.qrcode === 'function') {
      try {
        const qr = window.qrcode(0, 'M');
        qr.addData(cleanUrl);
        qr.make();
        const count = qr.getModuleCount();
        const boxSize = 370;
        const quietModules = 4;
        const cell = boxSize / (count + quietModules * 2);
        const boxX = (W - boxSize) / 2;
        const boxY = 208;

        // Crisp white QR backing for instant camera contrast
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(boxX, boxY, boxSize, boxSize);
        ctx.strokeStyle = '#e5d8c3';
        ctx.lineWidth = 2;
        ctx.strokeRect(boxX, boxY, boxSize, boxSize);

        ctx.fillStyle = '#2b1b17';
        for (let r = 0; r < count; r++) {
          for (let c = 0; c < count; c++) {
            if (qr.isDark(r, c)) {
              const x = boxX + (c + quietModules) * cell;
              const y = boxY + (r + quietModules) * cell;
              ctx.fillRect(Math.floor(x), Math.floor(y), Math.ceil(cell), Math.ceil(cell));
            }
          }
        }
      } catch {
        ctx.fillStyle = '#8f2432';
        ctx.font = '16px sans-serif';
        ctx.fillText('URL is too long for QR — use your short deployed link!', W / 2, 390);
      }
    }

    // 5. Handwritten Footer Sign-Off
    const senderName = state.sender.trim() || 'Me';
    ctx.fillStyle = '#36231e';
    ctx.font = '32px "Caveat", cursive';
    ctx.fillText(`Delivered with love, ${senderName}`, W / 2, 636);

    // Short domain caption at bottom
    const shortDisplay = cleanUrl.replace(/^https?:\/\//, '').split('#')[0].slice(0, 44);
    ctx.fillStyle = '#8c7666';
    ctx.font = '13px monospace';
    ctx.fillText(shortDisplay, W / 2, 682);
  }

  function openQrModal() {
    lastFocusedOpener = document.activeElement;
    const defaultUrl = getSuggestedShareUrl();
    if (!el.qrUrlInput.value) {
      el.qrUrlInput.value = defaultUrl;
    }
    const isLocal = /localhost|127\.0\.0\.1|^file:/i.test(el.qrUrlInput.value);
    el.qrLocalhostNotice.classList.toggle('hidden', !isLocal);
    renderQrGiftCard(el.qrUrlInput.value);
    el.qrModalRoot.classList.remove('hidden');
    el.qrModalRoot.classList.add('flex');
    el.closeQrBtn.focus();
  }

  function closeQrModal() {
    el.qrModalRoot.classList.add('hidden');
    el.qrModalRoot.classList.remove('flex');
    if (lastFocusedOpener && typeof lastFocusedOpener.focus === 'function') {
      lastFocusedOpener.focus();
    }
  }

  function downloadQrCardPng() {
    renderQrGiftCard(el.qrUrlInput.value);
    const url = el.qrCardCanvas.toDataURL('image/png');
    const a = document.createElement('a');
    const slug = (state.recipient || 'blanch').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `qr-gift-tag-for-${slug}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    foley.playSealConfirm();
    showToast('Downloaded printable QR Gift Card (.png)!');
  }

  // ==========================================
  // EVENT BINDINGS
  // ==========================================
  function bindEvents() {
    el.waxSealBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openEnvelope();
    });
    el.envelopeCard.addEventListener('click', () => openEnvelope());

    el.repackEnvelopeBtn.addEventListener('click', repackEnvelope);
    el.flipLetterBtn.addEventListener('click', () => flipLetter());
    document.querySelectorAll('.js-corner-flip').forEach((btn) => {
      btn.addEventListener('click', () => flipLetter());
    });

    el.soundToggleBtn.addEventListener('click', () => {
      foley.enabled = !foley.enabled;
      el.soundToggleBtn.setAttribute('aria-pressed', String(foley.enabled));
      el.iconSoundOn.classList.toggle('hidden', !foley.enabled);
      el.iconSoundOff.classList.toggle('hidden', foley.enabled);
      if (foley.enabled) foley.playPaperRustle(0.14, 1050);
    });

    el.themeToggleBtn.addEventListener('click', () => {
      state.candlelight = !state.candlelight;
      renderState();
      saveDraft();
    });

    el.openWriterBtn.addEventListener('click', openDrawer);
    if (el.openQrBtn) el.openQrBtn.addEventListener('click', openQrModal);
    if (el.closeQrBtn) el.closeQrBtn.addEventListener('click', closeQrModal);
    if (el.qrModalBackdrop) el.qrModalBackdrop.addEventListener('click', closeQrModal);
    if (el.qrUrlInput) {
      el.qrUrlInput.addEventListener('input', () => {
        const isLocal = /localhost|127\.0\.0\.1|^file:/i.test(el.qrUrlInput.value);
        el.qrLocalhostNotice.classList.toggle('hidden', !isLocal);
        renderQrGiftCard(el.qrUrlInput.value);
      });
    }
    if (el.downloadQrPngBtn) el.downloadQrPngBtn.addEventListener('click', downloadQrCardPng);
    el.closeWriterBtn.addEventListener('click', closeDrawer);
    el.drawerBackdrop.addEventListener('click', closeDrawer);
    el.tabBtnWords.addEventListener('click', () => switchTab('words'));
    el.tabBtnStyle.addEventListener('click', () => switchTab('style'));

    el.quickShareBtn.addEventListener('click', copyRecipientShareLink);
    el.drawerShareBtn.addEventListener('click', copyRecipientShareLink);
    el.exportHtmlBtn.addEventListener('click', exportStandaloneRecipientHtml);
    el.previewRecipientBtn.addEventListener('click', enterRecipientPreview);
    el.exitPreviewBtn.addEventListener('click', exitRecipientPreview);

    // Auto-balance paragraphs across Front & Back in one click
    el.autoBalanceBtn.addEventListener('click', () => {
      const split = balanceAcrossTwoPages(state.body, state.bodyBack);
      state.body = split.front;
      state.bodyBack = split.back;
      populateFormInputs();
      renderState();
      saveDraft();
      showToast('Balanced paragraphs spaciously across Front & Back');
    });

    const bindText = (inputEl, key) => {
      inputEl.addEventListener('input', () => {
        state[key] = inputEl.value;
        renderState();
        saveDraft();
      });
    };

    bindText(el.inputRecipient, 'recipient');
    bindText(el.inputDate, 'date');
    bindText(el.inputNervous, 'nervous');
    bindText(el.inputSalutation, 'salutation');
    bindText(el.inputBody, 'body');
    bindText(el.inputBodyBack, 'bodyBack');
    bindText(el.inputSignoff, 'signoff');
    bindText(el.inputSender, 'sender');
    bindText(el.inputPs, 'ps');

    // When editing Back Page Continuation or P.S., automatically flip to Back so writer sees changes live!
    const flipToBackWhenEditingBack = () => {
      if (isOpened && !isBackSide) flipLetter(true);
    };
    el.inputBodyBack.addEventListener('focus', flipToBackWhenEditingBack);
    el.inputSignoff.addEventListener('focus', flipToBackWhenEditingBack);
    el.inputSender.addEventListener('focus', flipToBackWhenEditingBack);
    el.inputPs.addEventListener('focus', flipToBackWhenEditingBack);

    const flipToFrontWhenEditingFront = () => {
      if (isOpened && isBackSide) flipLetter(false);
    };
    el.inputBody.addEventListener('focus', flipToFrontWhenEditingFront);
    el.inputSalutation.addEventListener('focus', flipToFrontWhenEditingFront);

    el.inputShowNervous.addEventListener('change', () => {
      state.showNervous = el.inputShowNervous.checked;
      renderState();
      saveDraft();
    });
    el.inputRuled.addEventListener('change', () => {
      state.ruled = el.inputRuled.checked;
      renderState();
      saveDraft();
    });

    document.querySelectorAll('[data-font-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.font = btn.dataset.fontChoice;
        renderState();
        saveDraft();
      });
    });

    document.querySelectorAll('[data-paper-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.paper = btn.dataset.paperChoice;
        renderState();
        saveDraft();
      });
    });

    document.querySelectorAll('[data-ink-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ink = btn.dataset.inkChoice;
        renderState();
        saveDraft();
      });
    });

    el.resetDefaultBtn.addEventListener('click', () => {
      state = { ...DEFAULT_STATE };
      populateFormInputs();
      renderState();
      saveDraft();
      showToast('Restored default letter');
    });

    document.addEventListener('keydown', (e) => {
      if (el.qrModalRoot && !el.qrModalRoot.classList.contains('hidden')) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeQrModal();
        }
        return;
      }
      const drawerOpen = !el.drawerRoot.classList.contains('hidden');
      if (drawerOpen) {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeDrawer();
          return;
        }
        if (e.key === 'Tab') {
          const focusables = el.drawerPanel.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );
          const visibleFocusables = Array.from(focusables).filter((node) => node.offsetParent !== null);
          if (visibleFocusables.length > 0) {
            const first = visibleFocusables[0];
            const last = visibleFocusables[visibleFocusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }
        return;
      }

      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return;

      if ((e.key === 'f' || e.key === 'F') && isOpened) {
        e.preventDefault();
        flipLetter();
      }
    });
  }

  renderState();
  syncSideUI(false);
  bindEvents();
  setupInteractiveGestures();
})();
