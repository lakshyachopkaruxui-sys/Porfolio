// Paired artefacts from the authored studies. Each caption distinguishes observation from intent.
const pairs = {
  "connectaid": [
    "Entering a birth year",
    "testing",
    "See the usability findings",
    [
      "Calendar",
      "assets/cases/connectaid/evidence/birth-date-calendar.webp",
      "The calendar opened one month at a time. People struggled to reach the year they were born.",
      "March calendar with controls for moving between months"
    ],
    [
      "Date wheels",
      "assets/cases/connectaid/evidence/birth-date-wheels.webp",
      "A separate year wheel lets patients skip decades of monthly pages. We still need to test it.",
      "Separate day, month and year wheels with 17 March 1972 selected"
    ]
  ],
  "syringe": [
    "Where the thumb rests",
    "prototype",
    "See the physical prototype",
    [
      "My sketch",
      "assets/cases/syringe/evidence/lakshya-sketches-1600.webp",
      "I explored a curved thumb rest and a rounded flange. The aim was to support a gloved hand while keeping the same plunger travel.",
      "Pencil studies of a thumb rest and rounded finger supports"
    ],
    [
      "In hand",
      "assets/cases/syringe/evidence/prototype-contact.webp",
      "Varun modelled the grip and we printed it together. We checked where fingers landed. The print leaked under pressure, and we didn’t measure delivered doses.",
      "A hand holding the printed grip with the thumb on its curved rest"
    ]
  ],
  "giggles": [
    "A second chance to answer",
    "feedback",
    "Read the turn rules",
    [
      "First miss",
      "assets/cases/giggles/evidence/child-retry.webp",
      "In the emotion prompt, a child can try another card after the first miss.",
      "Smiling child and a Try Again prompt on an emotion question"
    ],
    [
      "Second miss",
      "assets/cases/giggles/evidence/child-hint.webp",
      "In a different prompt about shapes, “no corners” is the clue after a second miss.",
      "A ball and the hint that its shape has no corners"
    ]
  ],
  "pixel-mania": [
    "Why the first colour matters",
    "exhibition",
    "See visitor work and feedback",
    [
      "First sketch",
      "assets/cases/pixel-mania/figma-exports/sketch-board.webp",
      "I wanted the drawing surface to do the work of a toolbar. Each tap cycles through the colours, so the first colour always takes the least effort.",
      "Notebook sketch of the pixel board and controls"
    ],
    [
      "Visitor drawing",
      "assets/cases/pixel-mania/evidence/visitor-artwork.webp",
      "A visitor drew “Payal” in blue. Each new square in the letters took just one tap.",
      "Blue pixel lettering spelling Payal on the exhibition board"
    ]
  ],
  "workplace-mode": [
    "One request on two dashboards",
    "states",
    "Compare the two dashboard versions",
    [
      "Message",
      "assets/cases/workplace-mode/audio-refinement/playback-status.webp",
      "The map stays in view. Two lines under the controls explain that the dashboard received the tap. The player hasn’t confirmed the change.",
      "A short status message under the music controls while the driver waits for Open coast."
    ],
    [
      "Panel",
      "assets/cases/workplace-mode/audio-refinement/playback-receipt.webp",
      "B adds a panel showing the request beside its status. I wanted to see whether a driver could tell that Open coast was still unconfirmed.",
      "A panel names Open coast as the request and shows that playback is still unconfirmed."
    ]
  ],
  "tear": [
    "Look down at the pond",
    "forest",
    "See the forest revisions",
    [
      "First pass",
      "assets/cases/tear/forest-ground-early.jpg",
      "First render. Tall grass leaves bare strips across the foreground.",
      "Early forest scene with dark grass and open patches beside the water"
    ],
    [
      "Reworked",
      "assets/cases/tear/forest-ground-revised.jpg",
      "Revised render. Shorter grasses fill the gaps along the water’s edge.",
      "Same pond surrounded by a denser mix of grass heights"
    ]
  ],
  "dhan-drishti": [
    "A pump fails at night",
    "literature",
    "Check the evidence for mist farming",
    [
      "The concept",
      "assets/cases/dhan-drishti/visuals/concept-aeroponic-rice-1024.webp",
      "In this speculative system, a pump delivers nutrients to exposed roots. If it stops, how long can a farmer wait for help?",
      "Concept illustration of a farmer inspecting a chamber where mist reaches rice roots"
    ],
    [
      "The repair",
      "assets/cases/dhan-drishti/visuals/night-alert-study-detail.webp",
      "I drew a technician arriving while a backup runs. The scene depends on the time it takes to find a part and get it to the farm.",
      "Two imagined scenes showing a night alert and a technician making a repair"
    ]
  ]
};

export function mountComparison(id, summary, linkChapter) {
  const [title, chapter, action, ...views] = pairs[id];
  const spread = document.createElement('section');
  spread.className = 'study-pair';
  spread.setAttribute('aria-labelledby','pair-question');
  spread.innerHTML = `
    <h3 id="pair-question"></h3>
    <div class="pair-switch" role="group" aria-labelledby="pair-question"></div>
    <figure><a data-case-image class="pair-picture" target="_blank" rel="noopener"></a></figure>
    <div class="pair-body"><p aria-live="polite" aria-atomic="true"></p><a></a></div>`;
  const caption = spread.querySelector('p');
  const switcher = spread.querySelector('.pair-switch');
  const picture = spread.querySelector('.pair-picture');
  const source = spread.querySelector('.pair-body a');
  source.textContent = action;
  linkChapter(source,chapter);
  spread.querySelector('h3').textContent = title;

  // A simultaneous view makes the difference legible without relying on memory.
  const format={
    connectaid:'dates',syringe:'notebook',
    giggles:'sequence',tear:'landscape','workplace-mode':'dashboard',
    'pixel-mania':'canvas','dhan-drishti':'season'
  }[id];
  spread.dataset.format=format;
  if(['dates','notebook','storyboard','sequence'].includes(format)){
    switcher.remove();
    picture.parentElement.remove();
    caption.remove();
    for(const [label,path,text,alt] of views){
      const fig=document.createElement('figure');
      const link=picture.cloneNode(false);
      const image=document.createElement('img');
      image.src=path;
      image.alt=alt;
      image.loading='lazy';
      link.href=path;
      link.setAttribute('aria-label','Enlarge image. '+alt);
      link.append(image);
      const description=document.createElement('figcaption');
      const name=document.createElement('strong');
      name.textContent=label;
      description.append(name,document.createTextNode(text));
      fig.append(link,description);
      source.parentElement.before(fig);
    }
    summary.after(spread);
    return;
  }

  const pages = views.map(([label,path,text,alt], index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    const img = document.createElement('img');
    img.alt = alt;
    // The dashboard comparison crops into full-size images. Reserve that
    // geometry before fetching so WebKit never starts with a zero-height crop.
    if(format==='dashboard'){
      img.width=1506;
      img.height=index ? 1035 : 960;
      img.loading='eager';
    }else img.loading='lazy';
    img.src = path;
    img.addEventListener('error',()=>{ img.classList.add('missing'); });
    switcher.append(button);
    button.addEventListener('click',()=>show(index,true));
    const line = document.createElement('span');
    line.textContent = text;
    caption.append(line);
    return {button, img, line};
  });
  switcher.addEventListener('keydown',event=>{
    if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
    const key=event.key;
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(key))return;
    const i=pages.findIndex(page=>page.button===event.target);
    if(i<0)return;
    event.preventDefault();
    const next=key==='Home'?0:key==='End'?pages.length-1:(i+(key==='ArrowLeft'?-1:1)+pages.length)%pages.length;
    pages[next].button.focus({preventScroll:true});
    pages[next].button.click();
  });
  function show(index, requested=false) {
    const {img} = pages[index];
    pages.forEach(({button,line},i)=>{
      button.setAttribute('aria-pressed',String(i===index));
      line.style.visibility = i===index ? 'visible' : 'hidden';
    });
    picture.href = img.src;
    picture.setAttribute('aria-label','Enlarge image. '+img.alt);
    if(requested)img.loading='eager';
    if(picture.firstElementChild!==img)picture.replaceChildren(img);
  }
  if(format==='landscape'){
    const stage=document.createElement('div');
    stage.className='pond';
    const slider=document.createElement('input');
    slider.type='range';
    slider.min='0';
    slider.max='100';
    slider.value='50';
    slider.setAttribute('aria-label','Reveal the reworked forest floor');
    const handle=document.createElement('span');
    handle.setAttribute('aria-hidden','true');
    const walk=()=>{
      const amount=Number(slider.value);
      stage.style.setProperty('--reveal',amount+'%');
      stage.style.setProperty('--handle-offset',((50-amount)*.46)+'px');
      slider.setAttribute('aria-valuetext',amount+'% reworked, '+(100-amount)+'% first pass');
      pages.forEach(({button},i)=>button.setAttribute('aria-pressed',String(amount===(i?100:0))));
    };
    // Give the slider its own images. Keep a separate full-size link for each pass.
    for(const [i,{img,button,line}] of pages.entries()){
      const layer=img.cloneNode();
      stage.append(layer);
      const select=button.cloneNode(true);
      switcher.replaceChild(select,button);
      pages[i].button=select;
      select.addEventListener('click',()=>{slider.value=i?'100':'0';walk();});
      const zoom=picture.cloneNode(false);
      zoom.className='pond-zoom';
      zoom.textContent=i?'Enlarge revision':'Enlarge first pass';
      img.hidden=true;
      zoom.href=img.src;
      zoom.append(img);
      line.append(zoom);
    }
    slider.addEventListener('input',walk);
    stage.append(handle,slider);
    picture.parentElement.replaceWith(stage);
    walk();
  }else show(0);
  summary.after(spread);
}
