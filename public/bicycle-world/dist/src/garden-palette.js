// Ground and route colours for the user-requested garden layer.
export const GARDEN_PALETTE=Object.freeze(globalThis.document?.documentElement.dataset.season === 'winter' ? {
  ground:'#dce9ed',outer:'#ccdce4',path:'#a9aea6',edge:'#eaf3f7',
  water:'#91b8c6',route:'#315d48',court:'#e5e8e4',
} : {
  ground:'#829578',outer:'#788b70',path:'#cdbb96',edge:'#e0d1b3',
  water:'#a7c8c7',route:'#315d48',court:'#e9e7d9',
});
