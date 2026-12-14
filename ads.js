(() => {
  const controlDelayMs = 1500;
  const literatureLink = document.querySelector('a[href="literature.html"]');
  const literatureSound = literatureLink ? new Audio('okh-zria-ia-tuda-polez.mp3') : null;
  let literatureSoundBlocked = false;
  if (literatureLink) {
    literatureSound.preload = 'auto';
    literatureLink.addEventListener('click', event => {
      event.preventDefault();
      const navigate = () => window.location.assign(literatureLink.href);
      if (literatureSoundBlocked || literatureSound.paused || literatureSound.ended) {
        navigate();
        return;
      }
      let navigated = false;
      const finish = () => {
        if (navigated) return;
        navigated = true;
        window.location.assign(literatureLink.href);
      };
      literatureSound.addEventListener('ended', finish, { once: true });
      window.setTimeout(finish, 8000);
    });
  }

  document.addEventListener('click', event => {
    const control = event.target.closest?.('button, a[href]');
    if (!control || control.dataset.clickDelayReplay === 'true') return;
    if (control.dataset.clickDelayPending === 'true') {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    event.preventDefault();
    event.stopImmediatePropagation();
    control.dataset.clickDelayPending = 'true';
    control.classList.add('click-delay-wait');
    if (control === literatureLink) {
      literatureSoundBlocked = false;
      literatureSound.currentTime = 0;
      literatureSound.play().catch(() => { literatureSoundBlocked = true; });
    }
    window.setTimeout(() => {
      delete control.dataset.clickDelayPending;
      control.classList.remove('click-delay-wait');
      if (!control.isConnected || control.disabled) return;
      control.dataset.clickDelayReplay = 'true';
      control.click();
      delete control.dataset.clickDelayReplay;
    }, controlDelayMs);
  }, true);

  const videos = [
    { id: 'MtaUBBqJtcw', title: 'Відео 1' },
    { id: 'Vx4t5ZFBEeo', title: 'Відео 2' },
    { id: 'wnjM8xPY92Y', title: 'Відео 3' },
    { id: 'aJjWYuahXYM', title: 'Thirsty? Lemon Lemon Lemon' },
    { id: '_PblHAguN4Q', title: 'Відео 5' },
    { id: 'HEUY-WoF08k', title: 'Відео 6' },
    { id: 'XY1Y6uKgiKs', title: 'Відео 7' },
    { id: '52rKlcQkzeM', title: 'YouTube Shorts' },
    { id: 'dLPdjEuEKcw', title: 'Відео 9' }
  ];
  const intervalMs = 10_000;
  const chance = 0.4;
  let isOpen = false;
  let activePopup = null;
  let activeStage = null;
  let activePlayer = null;
  let apiPromise = null;
  const supportMusic = new Audio('plea-music.mp3');
  const closeSound = new Audio('crowd-shocked.mp3');
  supportMusic.loop = true;
  closeSound.preload = 'auto';

  function loadYouTubeApi() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (apiPromise) return apiPromise;

    apiPromise = new Promise(resolve => {
      const previousCallback = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        if (typeof previousCallback === 'function') previousCallback();
        resolve(window.YT);
      };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      document.head.append(script);
    });
    return apiPromise;
  }

  function closeAd(popup) {
    if (popup !== activePopup) return;
    document.querySelector('.video-support-backdrop')?.remove();
    supportMusic.pause();
    supportMusic.currentTime = 0;
    if (activePlayer && typeof activePlayer.destroy === 'function') activePlayer.destroy();
    activePlayer = null;
    (activeStage || popup).remove();
    activePopup = null;
    activeStage = null;
    isOpen = false;
  }

  function showSupportDialog(popup) {
    if (popup !== activePopup || document.querySelector('.video-support-backdrop')) return;
    if (activePlayer && typeof activePlayer.pauseVideo === 'function') activePlayer.pauseVideo();
    const backdrop = document.createElement('div');
    backdrop.className = 'video-support-backdrop';
    backdrop.innerHTML = '<section class="video-support-dialog" role="dialog" aria-modal="true" aria-labelledby="video-support-title"><h2 id="video-support-title">Не закривай рекламу</h2><p>Сайт не заробляє без реклами. Будь ласка, підтримай його: перегляд допомагає нам продовжувати роботу.</p><div class="video-support-actions"><button class="video-support-close" type="button">Усе одно закрити</button><button class="video-support-donate" type="button">Задонатити на сайт</button><button class="video-support-continue" type="button">Продовжити перегляд</button></div></section>';
    backdrop.querySelector('.video-support-close').addEventListener('click', () => {
      closeSound.currentTime = 0;
      closeSound.play().catch(() => {});
      closeAd(popup);
    });
    backdrop.querySelector('.video-support-continue').addEventListener('click', () => {
      backdrop.remove();
      supportMusic.pause();
      supportMusic.currentTime = 0;
      if (activePlayer) {
        activePlayer.unMute();
        activePlayer.setVolume(100);
        activePlayer.playVideo();
      }
    });
    backdrop.querySelector('.video-support-donate').addEventListener('click', () => {
      if (location.pathname.endsWith('/donate.html')) {
        closeAd(popup);
        return;
      }
      try {
        window.saveCurrentQuizState?.();
        sessionStorage.setItem('nmt-return-url', location.href);
      } catch (_) {}
      supportMusic.pause();
      location.href = 'donate.html';
    });
    document.body.append(backdrop);
    supportMusic.currentTime = 0;
    supportMusic.play().catch(() => {});
    backdrop.querySelector('.video-support-close').focus();
  }

  function showAd() {
    if (isOpen || Math.random() >= chance) return;
    isOpen = true;
    const video = videos[Math.floor(Math.random() * videos.length)];
    const centered = Math.random() < 0.5;
    const popup = document.createElement('aside');
    popup.className = centered ? 'video-popup video-popup-large' : 'video-popup';
    popup.setAttribute('aria-label', 'Відеореклама');
    popup.innerHTML = '<div class="video-popup-head"><span>Реклама</span><button class="video-popup-close" type="button" aria-label="Закрити рекламу">×</button></div><div class="video-popup-frame"></div>';
    const closeButton = popup.querySelector('.video-popup-close');

    const iframe = document.createElement('iframe');
    const params = new URLSearchParams({ autoplay: '1', playsinline: '1', controls: '1', rel: '0', enablejsapi: '1' });
    if (location.protocol === 'http:' || location.protocol === 'https:') params.set('origin', location.origin);
    iframe.src = `https://www.youtube-nocookie.com/embed/${video.id}?${params.toString()}`;
    iframe.title = video.title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; web-share';
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.allowFullscreen = true;
    const frame = popup.querySelector('.video-popup-frame');
    const soundButton = document.createElement('button');
    soundButton.className = 'video-sound-enable';
    soundButton.type = 'button';
    soundButton.textContent = '▶ Увімкнути звук';
    soundButton.hidden = true;
    soundButton.addEventListener('click', () => {
      if (!activePlayer) return;
      activePlayer.unMute();
      activePlayer.setVolume(100);
      activePlayer.playVideo();
      soundButton.hidden = true;
    });
    frame.append(iframe, soundButton);
    closeButton.addEventListener('click', () => showSupportDialog(popup));

    if (centered) {
      const stage = document.createElement('div');
      stage.className = 'video-ad-stage';
      stage.append(popup);
      document.body.append(stage);
      activeStage = stage;
    } else {
      document.body.append(popup);
      activeStage = null;
    }
    activePopup = popup;

    loadYouTubeApi().then(YT => {
      if (!popup.isConnected || popup !== activePopup || !YT || !YT.Player) return;
      activePlayer = new YT.Player(iframe, {
        events: {
          onAutoplayBlocked: () => { soundButton.hidden = false; },
          onStateChange: event => {
            if (event.data === YT.PlayerState.ENDED) closeAd(popup);
          }
        }
      });
    }).catch(() => {});
  }

  window.setInterval(showAd, intervalMs);
})();
