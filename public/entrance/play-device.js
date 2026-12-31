// Desktop-site mode can widen the viewport and replace the Android user agent.
(() => {
  const {userAgent, platform, userAgentData, maxTouchPoints} = navigator;
  const shortEdge = Math.min(screen.width, screen.height);
  // Desktop-site mode can change the UA and layout width; the physical screen
  // and input capabilities also remain available before 3D starts loading.
  const touch = maxTouchPoints > 0 || matchMedia('(any-pointer: coarse)').matches;
  const applePhone = /iPhone|iPod/i.test(userAgent) || /iPhone|iPod/i.test(platform);
  const ipad = /iPad/i.test(userAgent) || /^iPad/i.test(platform) ||
    (touch && /Mac/i.test(platform) && shortEdge >= 600);
  const android = /Android/i.test(userAgent) || /Android/i.test(userAgentData?.platform || '') ||
    (touch && /Linux (?:arm|aarch)/i.test(platform) && !/CrOS/.test(userAgent));
  const phone = /Windows Phone|Mobi/i.test(userAgent) ||
    userAgentData?.mobile || (touch && shortEdge > 0 && shortEdge < 600);
  window.portfolioPlayBlocked = applePhone || (!ipad && Boolean(phone || android));
  // The lightweight HTML project summaries must still work on phones
  // when the interactive reader fails. They never start the 3D scene.
  const summaries = /^\/bicycle-world\/dist\/projects(?:\.html)?\/?$/.test(location.pathname);
  if (window.portfolioPlayBlocked && location.pathname.startsWith('/bicycle-world/') && !summaries) {
    window.portfolioPlayRedirecting = true;
    const project = /^#(?:portfolio\/)?project-([a-z0-9-]+)$/.exec(location.hash);
    const target=project && project[1] !== 'portfolio-world'
      ? '/normal-portfolio/#project-' + project[1]
      : '/normal-portfolio/play-on-desktop';
    // Go through the shell only once. Direct mobile links previously loaded
    // the pocket page outside the shell, then loaded it again inside.
    location.replace(self===top ? '/#'+new URLSearchParams({open:target}) : target);
  }
})();
