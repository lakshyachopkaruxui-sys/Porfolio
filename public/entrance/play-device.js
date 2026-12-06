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
  if (window.portfolioPlayBlocked && location.pathname.startsWith('/bicycle-world/')) {
    const project = /^#(?:portfolio\/)?project-([a-z0-9-]+)$/.exec(location.hash);
    location.replace(project && project[1] !== 'portfolio-world'
      ? '/normal-portfolio/#project-' + project[1]
      : '/normal-portfolio/play-on-desktop.html');
  }
})();
