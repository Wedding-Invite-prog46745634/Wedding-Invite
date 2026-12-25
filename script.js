(() => {
  'use strict';

  const DEFAULT_CONFIG = {
    brideName: 'ملك',
    groomName: 'محمود',
    verse: '﴿ وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا ﴾',
    kicker: 'دعوة زفاف',
    invitationMessage:
      'بكل الحب والسرور، نتشرف بدعوتكم لحضور حفل زفافنا ومشاركتنا أجمل لحظات العمر، حيث تكتمل فرحتنا بوجودكم الغالي ودفء دعواتكم الصادقة.',
    weddingDateISO: '2027-01-30T18:00:00+02:00',
    displayDate: 'السبت، ٣٠ يناير ٢٠٢٧',
    displayTime: 'الساعة ٦:٠٠ مساءً',
    venueAddress: 'قاعة لافيدا — دار المركبات',
    venueNote: 'صلاح سالم تقاطع شارع السكة البيضاء، العباسية',
    mapsUrl: 'https://maps.app.goo.gl/KcBnUnDqUWsQBuZFA',
    youtubeVideoId: 'tntu_zHVCdI',
    googleScriptUrl: '',
  };

  let activeConfig = { ...DEFAULT_CONFIG, ...(window.WEDDING_CONFIG || {}) };
  let countdownTimerId = null;
  let ytPlayer = null;
  let ytReady = false;
  let musicPlaying = false;
  let pendingPlayMusic = false;

  const els = {
    rosePetalsLayer: document.getElementById('rosePetalsLayer'),
    musicToggleBtn: document.getElementById('musicToggleBtn'),
    musicToggleLabel: document.getElementById('musicToggleLabel'),
    envelopeOverlay: document.getElementById('envelopeOverlay'),
    weddingEnvelope: document.getElementById('weddingEnvelope'),
    envelopeMonogram: document.getElementById('envelopeMonogram'),
    envelopeCoupleNames: document.getElementById('envelopeCoupleNames'),
    letterNames: document.getElementById('letterNames'),
    sectionTransitionFx: document.getElementById('sectionTransitionFx'),
    header: document.getElementById('siteHeader'),
    navToggle: document.getElementById('navToggle'),
    navLinks: document.getElementById('navLinks'),
    brandLink: document.getElementById('brandLink'),
    monogramCircle: document.getElementById('monogramCircle'),
    brandNames: document.getElementById('brandNames'),
    heroVerse: document.getElementById('heroVerse'),
    heroKicker: document.getElementById('heroKicker'),
    crestMonogram: document.getElementById('crestMonogram'),
    brideNameDisplay: document.getElementById('brideNameDisplay'),
    groomNameDisplay: document.getElementById('groomNameDisplay'),
    invitationMessage: document.getElementById('invitationMessage'),
    heroDateText: document.getElementById('heroDateText'),
    heroVenueText: document.getElementById('heroVenueText'),
    heroTimeText: document.getElementById('heroTimeText'),
    countdownCompleteTitle: document.getElementById('countdownCompleteTitle'),
    cdDays: document.getElementById('cdDays'),
    cdHours: document.getElementById('cdHours'),
    cdMinutes: document.getElementById('cdMinutes'),
    cdSeconds: document.getElementById('cdSeconds'),
    cdDaysLabel: document.getElementById('cdDaysLabel'),
    cdHoursLabel: document.getElementById('cdHoursLabel'),
    cdMinutesLabel: document.getElementById('cdMinutesLabel'),
    cdSecondsLabel: document.getElementById('cdSecondsLabel'),
    countdownGrid: document.getElementById('countdownGrid'),
    countdownComplete: document.getElementById('countdownComplete'),
    daysSummary: document.getElementById('daysSummary'),
    addToCalendarBtn: document.getElementById('addToCalendarBtn'),
    venueAddressText: document.getElementById('venueAddressText'),
    venueNoteText: document.getElementById('venueNoteText'),
    venueDateText: document.getElementById('venueDateText'),
    venueTimeText: document.getElementById('venueTimeText'),
    venueMapLink: document.getElementById('venueMapLink'),
    copyAddressBtn: document.getElementById('copyAddressBtn'),
    copyFeedback: document.getElementById('copyFeedback'),
    rsvpFormCard: document.getElementById('rsvpFormCard'),
    rsvpForm: document.getElementById('rsvpForm'),
    guestName: document.getElementById('guestName'),
    guestCountGroup: document.getElementById('guestCountGroup'),
    guestCount: document.getElementById('guestCount'),
    companionsHint: document.getElementById('companionsHint'),
    decreaseGuests: document.getElementById('decreaseGuests'),
    increaseGuests: document.getElementById('increaseGuests'),
    guestNote: document.getElementById('guestNote'),
    guestNameError: document.getElementById('guestNameError'),
    confirmationCard: document.getElementById('confirmationCard'),
    confirmHeading: document.getElementById('confirmHeading'),
    confirmSubtitle: document.getElementById('confirmSubtitle'),
    confirmHeart: document.getElementById('confirmHeart'),
    confirmMeta: document.getElementById('confirmMeta'),
    newBookingBtn: document.getElementById('newBookingBtn'),
    footerMonogram: document.getElementById('footerMonogram'),
    footerMeta: document.getElementById('footerMeta'),
  };

  function pad(num) {
    return String(num).padStart(2, '0');
  }

  function arabicUnit(value, singular, dual, plural3to10, plural11plus) {
    if (value === 1) return singular;
    if (value === 2) return dual;
    if (value >= 3 && value <= 10) return plural3to10;
    return plural11plus;
  }

  function getWeddingDate() {
    const parsed = new Date(activeConfig.weddingDateISO);
    return Number.isNaN(parsed.getTime()) ? new Date(DEFAULT_CONFIG.weddingDateISO) : parsed;
  }

  function applyConfig(nextConfig) {
    activeConfig = { ...DEFAULT_CONFIG, ...activeConfig, ...nextConfig };

    const bride = activeConfig.brideName || DEFAULT_CONFIG.brideName;
    const groom = activeConfig.groomName || DEFAULT_CONFIG.groomName;
    const coupleNames = `${bride} و ${groom}`;
    const firstB = Array.from(bride.trim())[0] || 'م';
    const firstG = Array.from(groom.trim())[0] || 'م';

    document.title = `دعوة زفاف ${coupleNames} | ${activeConfig.displayDate}`;
    if (els.brandLink) els.brandLink.setAttribute('aria-label', coupleNames);
    if (els.monogramCircle) els.monogramCircle.textContent = `${firstB} & ${firstG}`;
    if (els.envelopeMonogram) els.envelopeMonogram.textContent = `${firstB} & ${firstG}`;
    if (els.envelopeCoupleNames) els.envelopeCoupleNames.textContent = `دعوة زفاف ${coupleNames}`;
    if (els.letterNames) els.letterNames.textContent = `${bride} & ${groom}`;
    if (els.crestMonogram) {
      els.crestMonogram.textContent = firstB === firstG ? firstB : `${firstB} و ${firstG}`;
    }
    if (els.brandNames) els.brandNames.textContent = coupleNames;
    if (els.heroVerse) els.heroVerse.textContent = activeConfig.verse;
    if (els.heroKicker) els.heroKicker.textContent = activeConfig.kicker;
    if (els.brideNameDisplay) els.brideNameDisplay.textContent = bride;
    if (els.groomNameDisplay) els.groomNameDisplay.textContent = groom;
    if (els.invitationMessage) els.invitationMessage.textContent = activeConfig.invitationMessage;
    if (els.heroDateText) els.heroDateText.textContent = activeConfig.displayDate;
    if (els.heroVenueText) els.heroVenueText.textContent = activeConfig.venueAddress;
    if (els.heroTimeText) els.heroTimeText.textContent = activeConfig.displayTime;
    if (els.countdownCompleteTitle) {
      els.countdownCompleteTitle.textContent = `اليوم هو يوم زفاف ${coupleNames}`;
    }
    if (els.venueAddressText) els.venueAddressText.textContent = activeConfig.venueAddress;
    if (els.venueNoteText) els.venueNoteText.textContent = activeConfig.venueNote;
    if (els.venueDateText) els.venueDateText.textContent = activeConfig.displayDate;
    if (els.venueTimeText) {
      els.venueTimeText.textContent = `يبدأ استقبال الضيوف ${activeConfig.displayTime}`;
    }
    if (els.venueMapLink && activeConfig.mapsUrl) {
      els.venueMapLink.href = activeConfig.mapsUrl;
    }
    if (els.footerMonogram) els.footerMonogram.textContent = `${bride} & ${groom}`;
    if (els.footerMeta) {
      els.footerMeta.textContent = `${activeConfig.displayDate} • ${activeConfig.venueAddress}`;
    }

    startCountdownLoop();
  }

  async function syncRemoteConfig() {
    if (!activeConfig.googleScriptUrl) return;
    try {
      const separator = activeConfig.googleScriptUrl.includes('?') ? '&' : '?';
      const url = `${activeConfig.googleScriptUrl}${separator}action=config&t=${Date.now()}`;
      const res = await fetch(url);
      if (!res.ok) return;
      const data = await res.json();
      if (data && data.config && typeof data.config === 'object') {
        applyConfig(data.config);
      }
    } catch {
      // الاحتفاظ بالإعدادات الافتراضية بسلاسة عند تعذر الاتصال
    }
  }

  /* 1. Navigation & Header */
  function initNavigation() {
    window.addEventListener('scroll', () => {
      els.header.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });

    els.navToggle.addEventListener('click', () => {
      const isOpen = els.navLinks.classList.toggle('open');
      els.navToggle.setAttribute('aria-expanded', String(isOpen));
    });

    els.navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        els.navLinks.classList.remove('open');
        els.navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* 2. Countdown Timer */
  function updateCountdown() {
    const now = new Date();
    const weddingDate = getWeddingDate();
    const diffMs = weddingDate.getTime() - now.getTime();

    if (diffMs <= 0) {
      els.countdownGrid.classList.add('hidden');
      els.countdownComplete.classList.remove('hidden');
      els.daysSummary.textContent = 'بدأت مراسم اليوم المنتظر — نتمنى لكم وقتاً سعيداً.';
      return false;
    }

    els.countdownGrid.classList.remove('hidden');
    els.countdownComplete.classList.add('hidden');

    const totalSeconds = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    els.cdDays.textContent = String(days);
    els.cdHours.textContent = pad(hours);
    els.cdMinutes.textContent = pad(minutes);
    els.cdSeconds.textContent = pad(seconds);

    els.cdDaysLabel.textContent = arabicUnit(days, 'يوم', 'يومان', 'أيام', 'يوماً');
    els.cdHoursLabel.textContent = arabicUnit(hours, 'ساعة', 'ساعتان', 'ساعات', 'ساعة');
    els.cdMinutesLabel.textContent = arabicUnit(minutes, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة');
    els.cdSecondsLabel.textContent = arabicUnit(seconds, 'ثانية', 'ثانيتان', 'ثوانٍ', 'ثانية');

    if (days === 0) {
      els.daysSummary.textContent = `متبقي أقل من يوم واحد (${hours} ${els.cdHoursLabel.textContent}) على حفل الزفاف.`;
    } else {
      els.daysSummary.textContent = `متبقي ${days} ${arabicUnit(days, 'يوم', 'يومان', 'أيام', 'يوماً')} على ليلة الزفاف — ${activeConfig.displayDate}`;
    }
    return true;
  }

  function startCountdownLoop() {
    if (countdownTimerId) {
      clearInterval(countdownTimerId);
      countdownTimerId = null;
    }
    const active = updateCountdown();
    if (active) {
      countdownTimerId = setInterval(() => {
        if (!updateCountdown()) {
          clearInterval(countdownTimerId);
          countdownTimerId = null;
        }
      }, 1000);
    }
  }

  function initCountdown() {
    startCountdownLoop();
    els.addToCalendarBtn.addEventListener('click', downloadCalendarInvite);
  }

  function toIcsUtc(date) {
    return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  }

  function downloadCalendarInvite() {
    const start = getWeddingDate();
    const end = new Date(start.getTime() + 5 * 60 * 60 * 1000);
    const coupleNames = `${activeConfig.brideName} و ${activeConfig.groomName}`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Wedding Invite//AR',
      'BEGIN:VEVENT',
      `UID:wedding-${start.getTime()}@wedding-invite`,
      `DTSTAMP:${toIcsUtc(new Date())}`,
      `DTSTART:${toIcsUtc(start)}`,
      `DTEND:${toIcsUtc(end)}`,
      `SUMMARY:حفل زفاف ${coupleNames}`,
      `LOCATION:${activeConfig.venueAddress}`,
      `DESCRIPTION:نتشرف بدعوتكم لحضور حفل زفاف ${coupleNames}.`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'wedding-invite.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  /* 3. Venue Address Copy */
  function initVenue() {
    els.copyAddressBtn.addEventListener('click', async () => {
      const address = activeConfig.venueAddress;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(address);
        } else {
          const tempInput = document.createElement('textarea');
          tempInput.value = address;
          tempInput.style.position = 'fixed';
          tempInput.style.opacity = '0';
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }
        els.copyFeedback.textContent = 'تم نسخ عنوان القاعة بنجاح.';
      } catch {
        els.copyFeedback.textContent = `العنوان: ${address}`;
      }

      setTimeout(() => {
        els.copyFeedback.textContent = '';
      }, 3000);
    });
  }

  /* 4. Private RSVP Submission */
  function getSelectedAttendance() {
    const checked = els.rsvpForm.querySelector('input[name="attendance"]:checked');
    return checked ? checked.value : 'attending';
  }

  function syncGuestCountVisibility() {
    const isAttending = getSelectedAttendance() === 'attending';
    els.guestCountGroup.classList.toggle('hidden', !isAttending);
  }

  function updateCompanionsHint() {
    if (!els.companionsHint) return;
    const companions = Math.max(0, Number(els.guestCount.value) || 0);
    const total = 1 + companions;
    if (companions === 0) {
      els.companionsHint.textContent = 'ستحضر بمفردك (إجمالي ١)';
    } else if (companions === 1) {
      els.companionsHint.textContent = 'معاك شخص واحد (إجمالي ٢)';
    } else if (companions === 2) {
      els.companionsHint.textContent = 'معاك شخصان (إجمالي ٣)';
    } else {
      els.companionsHint.textContent = `معاك ${companions} أشخاص (إجمالي ${total})`;
    }
  }

  function validateForm() {
    const nameValue = els.guestName.value.trim();
    els.guestNameError.textContent = '';

    if (nameValue.length < 2) {
      els.guestNameError.textContent = 'يرجى إدخال الاسم الكامل بشكل صحيح.';
      return false;
    }

    return true;
  }

  function showConfirmation(booking) {
    const isAttending = booking.attendance === 'attending';

    if (isAttending) {
      els.confirmHeading.textContent = 'تم تأكيد الدعوة';
      els.confirmSubtitle.textContent = 'نتشرف بلقائكم';
      els.confirmHeart.classList.remove('hidden');
      const countText = booking.companions === 0
        ? 'حضور فردي (١)'
        : `معاه ${booking.companions} (إجمالي ${booking.guests})`;
      els.confirmMeta.textContent = `باسم: ${booking.name} • ${countText}`;
    } else {
      els.confirmHeading.textContent = 'تم تسجيل اعتذاركم';
      els.confirmSubtitle.textContent = 'شكراً لتواصلكم ونتمنى لكم كل السعادة';
      els.confirmHeart.classList.add('hidden');
      els.confirmMeta.textContent = `باسم: ${booking.name}`;
    }

    els.rsvpFormCard.classList.add('hidden');
    els.confirmationCard.classList.remove('hidden');
  }

  async function submitBookingRemotely(booking) {
    const isLocalHost = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);

    if (activeConfig.googleScriptUrl) {
      await fetch(activeConfig.googleScriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...booking, type: 'rsvp' }),
      });
      return;
    }

    if (!isLocalHost && window.location.protocol.startsWith('http')) {
      const formData = new URLSearchParams({
        'form-name': 'wedding-rsvp',
        guestName: booking.name,
        attendance: booking.attendanceText,
        companionsCount: String(booking.companions),
        guestCount: String(booking.guests),
        guestNote: booking.note,
      });

      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData.toString(),
      });
    }
  }

  function initRsvp() {
    els.rsvpForm.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener('change', syncGuestCountVisibility);
    });

    els.decreaseGuests.addEventListener('click', () => {
      const current = Number(els.guestCount.value) || 0;
      if (current > 0) {
        els.guestCount.value = String(current - 1);
        updateCompanionsHint();
      }
    });

    els.increaseGuests.addEventListener('click', () => {
      const current = Number(els.guestCount.value) || 0;
      if (current < 10) {
        els.guestCount.value = String(current + 1);
        updateCompanionsHint();
      }
    });

    els.rsvpForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!validateForm()) return;

      const submitBtn = els.rsvpForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;

      const attendance = getSelectedAttendance();
      const companions = attendance === 'attending' ? Math.max(0, Number(els.guestCount.value) || 0) : 0;
      const booking = {
        name: els.guestName.value.trim(),
        attendance,
        attendanceText: attendance === 'attending' ? 'أكد الحضور' : 'اعتذر عن الحضور',
        companions,
        guests: attendance === 'attending' ? 1 + companions : 0,
        note: els.guestNote.value.trim(),
        submittedAt: new Date().toLocaleString('ar-EG'),
      };

      try {
        await submitBookingRemotely(booking);
      } catch {
        // عرض رسالة التأكيد بسلاسة حتى في وضع المعاينة المحلية
      } finally {
        submitBtn.disabled = false;
      }

      showConfirmation(booking);
      els.confirmationCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    els.newBookingBtn.addEventListener('click', () => {
      els.rsvpForm.reset();
      els.guestCount.value = '0';
      updateCompanionsHint();
      syncGuestCountVisibility();
      els.guestNameError.textContent = '';
      els.confirmationCard.classList.add('hidden');
      els.rsvpFormCard.classList.remove('hidden');
    });

    updateCompanionsHint();
    syncGuestCountVisibility();
  }

  /* 5. YouTube Wedding Song, Falling Red Roses & Envelope Opening */
  function updateMusicButton() {
    if (!els.musicToggleBtn || !els.musicToggleLabel) return;
    els.musicToggleBtn.classList.toggle('is-paused', !musicPlaying);
    els.musicToggleLabel.textContent = musicPlaying ? 'إيقاف الأغنية' : 'تشغيل الأغنية';
  }

  function startWeddingMusic() {
    if (els.musicToggleBtn) {
      els.musicToggleBtn.classList.remove('hidden');
    }
    if (!ytPlayer || !ytReady) {
      pendingPlayMusic = true;
      updateMusicButton();
      return;
    }
    try {
      ytPlayer.unMute();
      ytPlayer.setVolume(85);
      ytPlayer.playVideo();
      musicPlaying = true;
    } catch {
      musicPlaying = false;
    }
    updateMusicButton();
  }

  function initWeddingMusic() {
    const videoId = activeConfig.youtubeVideoId || DEFAULT_CONFIG.youtubeVideoId;
    if (!videoId || !document.getElementById('ytPlayer')) return;

    window.onYouTubeIframeAPIReady = () => {
      if (!window.YT || !window.YT.Player) return;
      ytPlayer = new window.YT.Player('ytPlayer', {
        height: '1',
        width: '1',
        videoId,
        playerVars: {
          autoplay: 0,
          loop: 1,
          playlist: videoId,
          controls: 0,
          disablekb: 1,
          fs: 0,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: () => {
            ytReady = true;
            if (pendingPlayMusic) {
              pendingPlayMusic = false;
              startWeddingMusic();
            }
          },
          onStateChange: (event) => {
            if (!window.YT) return;
            if (event.data === window.YT.PlayerState.PLAYING) {
              musicPlaying = true;
              updateMusicButton();
            } else if (
              event.data === window.YT.PlayerState.PAUSED ||
              event.data === window.YT.PlayerState.ENDED
            ) {
              musicPlaying = false;
              updateMusicButton();
            }
          },
          onError: () => {
            musicPlaying = false;
            updateMusicButton();
          },
        },
      });
    };

    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.async = true;
    document.head.appendChild(tag);

    if (els.musicToggleBtn) {
      els.musicToggleBtn.addEventListener('click', () => {
        if (!ytPlayer || !ytReady) {
          startWeddingMusic();
          return;
        }
        try {
          if (musicPlaying) {
            ytPlayer.pauseVideo();
            musicPlaying = false;
          } else {
            ytPlayer.unMute();
            ytPlayer.playVideo();
            musicPlaying = true;
          }
        } catch {
          musicPlaying = false;
        }
        updateMusicButton();
      });
    }
  }

  function initRosePetals() {
    if (!els.rosePetalsLayer) return;

    const petalMarkup = (variant) => {
      if (variant % 3 === 0) {
        return `<svg class="rose-petal-inner" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M14 5C17 5 20 8 20 12C20 17 16 22 14 23C12 22 8 17 8 12C8 8 11 5 14 5Z" fill="#b82334"/>
          <path d="M14 7C16.5 9 17 13 14 16C11 13 11.5 9 14 7Z" fill="#db4252"/>
          <path d="M9 11C6 12 6 17 10 20" stroke="#961826" stroke-width="1.2" stroke-linecap="round"/>
        </svg>`;
      }
      return `<svg class="rose-petal-inner" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 3C16.5 4.5 19.5 9.5 18 14.5C16.8 18.4 13.5 20.5 10 20.2C6.8 19.9 4.5 16.6 5.2 12.2C5.9 7.8 8.8 4.2 12 3Z" fill="#c42b3c"/>
        <path d="M12 5.5C14.8 7.5 15.8 11.5 14 15.5" stroke="#e45a68" stroke-opacity="0.55" stroke-width="1.1" stroke-linecap="round"/>
      </svg>`;
    };

    const count = 14;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const el = document.createElement('span');
      el.className = 'rose-petal';
      const x = ((i * 7.3) + (i % 3) * 4) % 96;
      const size = 14 + (i % 4) * 3;
      const dur = 12 + (i % 5) * 2.2;
      const delay = -(i * 1.4);
      const drift = (i % 2 === 0 ? 1 : -1) * (18 + (i % 3) * 14);
      const swayDur = 3.8 + (i % 4) * 0.7;
      const alpha = 0.45 + (i % 3) * 0.12;

      el.style.setProperty('--x', `${x}%`);
      el.style.setProperty('--size', `${size}px`);
      el.style.setProperty('--dur', `${dur}s`);
      el.style.setProperty('--delay', `${delay}s`);
      el.style.setProperty('--drift', `${drift}px`);
      el.style.setProperty('--sway-dur', `${swayDur}s`);
      el.style.setProperty('--alpha', String(alpha));
      el.innerHTML = petalMarkup(i);
      fragment.appendChild(el);
    }

    els.rosePetalsLayer.appendChild(fragment);
  }

  function initPhotoProtection() {
    document.addEventListener('contextmenu', (e) => {
      if (e.target.closest('.section, .hero-section, .envelope-overlay')) {
        e.preventDefault();
      }
    });
    document.addEventListener('dragstart', (e) => {
      e.preventDefault();
    });
  }

  function initEnvelope() {
    if (!els.envelopeOverlay || !els.weddingEnvelope) {
      document.body.classList.remove('envelope-locked');
      return;
    }

    let opened = false;
    function openEnvelope() {
      if (opened) return;
      opened = true;
      startWeddingMusic();
      els.weddingEnvelope.classList.add('is-opening');

      setTimeout(() => {
        els.envelopeOverlay.classList.add('is-opened');
        document.body.classList.remove('envelope-locked');
        const heroCard = document.getElementById('heroPaperCard');
        if (heroCard) heroCard.classList.add('visible');
      }, 1150);
    }

    els.weddingEnvelope.addEventListener('click', openEnvelope);
    els.weddingEnvelope.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openEnvelope();
      }
    });
  }

  function initSectionTransitions() {
    const links = document.querySelectorAll('a[href^="#"]');
    let fxTimeout = null;

    links.forEach((link) => {
      link.addEventListener('click', (event) => {
        const targetId = link.getAttribute('href');
        if (!targetId || targetId === '#') return;
        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        event.preventDefault();

        if (els.sectionTransitionFx) {
          els.sectionTransitionFx.classList.add('active');
          clearTimeout(fxTimeout);
          fxTimeout = setTimeout(() => {
            els.sectionTransitionFx.classList.remove('active');
          }, 520);
        }

        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        targetEl.classList.remove('section-entering');
        // Force reflow so animation replays cleanly on every jump
        void targetEl.offsetWidth;
        targetEl.classList.add('section-entering');
      });
    });
  }

  /* 6. Scroll Reveal & Ornamental Draw */
  function initReveal() {
    const revealItems = document.querySelectorAll('.reveal, .reveal-graphic');
    if (!('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealItems.forEach((el) => observer.observe(el));
  }

  /* Initialize Everything */
  applyConfig(activeConfig);
  initWeddingMusic();
  initRosePetals();
  initPhotoProtection();
  initEnvelope();
  initNavigation();
  initSectionTransitions();
  initCountdown();
  initVenue();
  initRsvp();
  initReveal();
  syncRemoteConfig();
})();
