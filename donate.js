(() => {
  const buttons = [...document.querySelectorAll('[data-amount]')];
  const thanks = document.querySelector('#donate-thanks');
  const note = document.querySelector('.donate-note');
  const music = new Audio('donate-music.mp3');
  const confirmationSound = new Audio('donate-confirm.mp3');
  const navigationSound = new Audio('crowd-shocked.mp3');
  music.loop = true;
  confirmationSound.preload = 'auto';
  navigationSound.preload = 'auto';

  let homeNavigationPending = false;
  const homeLinks = [...document.querySelectorAll('a[href="index.html"]')];
  homeLinks.forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      if (homeNavigationPending) return;
      homeNavigationPending = true;
      navigationSound.currentTime = 0;
      const navigate = () => window.location.assign(link.href);
      navigationSound.addEventListener('ended', navigate, { once: true });
      navigationSound.play().catch(navigate);
      window.setTimeout(navigate, 3000);
    });
  });

  music.play().catch(() => {
    const playButton = document.createElement('button');
    playButton.type = 'button';
    playButton.className = 'donate-music-button';
    playButton.textContent = '▶ Увімкнути музику';
    playButton.addEventListener('click', () => {
      music.play().then(() => playButton.remove()).catch(() => {});
    });
    document.querySelector('.donate-card').append(playButton);
  });

  window.addEventListener('pagehide', () => {
    music.pause();
    music.currentTime = 0;
  });

  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(item => { item.disabled = true; });
    music.pause();
    music.currentTime = 0;
    confirmationSound.currentTime = 0;
    note.hidden = true;
    thanks.innerHTML = '<strong>Дякуємо вам, пані Галино!</strong><span>Повертаємо тебе на попередню сторінку…</span>';
    thanks.hidden = false;
    const returnToPreviousPage = () => {
      let returnUrl = 'index.html';
      try {
        returnUrl = sessionStorage.getItem('nmt-return-url') || returnUrl;
        sessionStorage.removeItem('nmt-return-url');
      } catch (_) {}
      window.location.replace(returnUrl);
    };
    let returned = false;
    const finish = () => {
      if (returned) return;
      returned = true;
      returnToPreviousPage();
    };
    confirmationSound.addEventListener('ended', finish, { once: true });
    confirmationSound.play().catch(() => window.setTimeout(finish, 1800));
    window.setTimeout(finish, 3000);
  }));
})();
