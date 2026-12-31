// Five small linocuts. Draw only the open card, with no external fonts or fetches.
const designs={
  about:['A page from my desk','#f5cf87','<path fill="#fff9ea" d="M-137-84Q-75-108 0-74Q77-111 137-84V87Q62 62 0 95Q-74 61-137 87Z"/><path d="M0-74V95M-111-41q42-9 84 6m-83 25q43-8 83 7m-82 27q24-5 65 5"/><path d="M31 40l34-64 46 53-22-8-19 6-15-5Z" fill="#7eb092"/><circle cx="98" cy="-45" r="13" fill="#ed7854"/><path d="M-31 105L90-35l15 13L-16 118l-28 14Z" fill="#ef9d40"/>'],
  projects:['From sketch to screen','#88c6ca','<rect x="-134" y="-95" width="256" height="166" rx="16" fill="#fff7df"/><path d="M-16 71v34m-48 0h90M-133-61h255M-110-78h2m16 0h2m16 0h2"/><rect x="-110" y="-39" width="83" height="84" rx="6" fill="#f5b454"/><path d="M-93 26l18-26 14 15 12-8 9 15M0-26h73M0 2h48M0 26h29"/><rect x="66" y="-13" width="74" height="130" rx="14" fill="#e88561"/><path d="M93 2h17m-20 98h26"/>'],
  work:['One more song','#ec9f79','<circle r="113" fill="#294941"/><circle r="87" stroke="#5a7c69"/><circle r="73" stroke="#5a7c69"/><circle r="44" fill="#ffe4a2"/><circle r="7" fill="#fff9ef"/><path d="M95-105h44v92l-47 52" stroke-width="12" stroke="#fff9ef"/><path d="M71 42l28-28 19 19-31 30Z" fill="#ffcd67"/><path d="M-155 26v-83l52-12v52"/><ellipse cx="-169" cy="33" rx="15" ry="11" fill="#ffcd67"/><ellipse cx="-117" cy="-11" rx="15" ry="11" fill="#ffcd67"/>'],
  music:['An afternoon in the lab','#b6cf93','<path d="M-40-100h80v19H30v52l75 111q12 22-15 22H-90q-27 0-15-22l75-111v-52h-10Z" fill="#fff9ed"/><path d="M-47 0q29-16 49 0T47 0l58 82q12 22-15 22H-90q-27 0-15-22Z" fill="#6cbbbd"/><path d="M-30-81h60M53 35h-19m36 29H48"/><g fill="#ffd084"><circle cx="-34" cy="51" r="14"/><circle cx="-4" cy="26" r="7"/><circle cx="67" cy="-78" r="11"/><circle cx="89" cy="-111" r="6"/></g>'],
  cloud:['A little sky to keep','#98cfe4','<path d="M-137-46h65l26-40h87l24 40h71q16 0 16 16V78q0 17-16 17h-273q-15 0-15-17V-30q0-16 15-16Z" fill="#fff5dc"/><circle cy="21" r="79" fill="#314e47"/><circle cy="21" r="61" fill="#99d5e9"/><path d="M-49 37q-3-17 17-17 10-45 41-18 22-7 23 14 20 0 16 21Z" fill="#fff9ed"/><circle cx="112" cy="-15" r="12" fill="#ee8e58"/><path d="M-121-60h33" stroke-width="11"/>']
};
function print(id){
  const [title,sky,motif]=designs[id],no=Object.keys(designs).indexOf(id)+1;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="960" viewBox="0 0 720 480">
  <rect width="720" height="480" fill="#fff9ed"/><rect x="18" y="18" width="684" height="345" rx="8" fill="${sky}"/>
  <circle cx="544" cy="105" r="48" fill="#fff1bc"/><path d="M18 218Q151 96 323 213T702 190V360H18Z" fill="#90b89a"/>
  <path d="M18 246Q205 329 421 239T702 275V363H18Z" fill="#497760"/>
  <path d="M76 363Q43 293 264 283T434 233Q551 267 321 299T215 363" fill="#f5d7a1"/>
  <g fill="none" stroke="#243f38" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  <path d="M77 104q13-7 24 7 3-14 18-14m10-18q8-5 17 4 3-11 14-9" stroke-width="3"/>
  <g transform="translate(345 187) rotate(-8)">${motif}</g></g>
  <g fill="#243f38"><text x="34" y="412" font-family="Georgia,serif" font-size="36" font-style="italic">${title}</text>
  <text x="36" y="449" font-family="sans-serif" font-size="16" letter-spacing="2">LAKSHYA’S BICYCLE GARDEN</text></g>
  <g transform="translate(620 391) rotate(11)" fill="#b34a2d" text-anchor="middle" font-family="Georgia,serif">
  <g stroke="#b34a2d" stroke-width="2" fill="#fff9ed"><circle r="56"/><circle r="50"/></g><text font-size="35">LC</text><text y="26" font-size="18">0${no} / 05</text></g></svg>`;
}
export function trailPrints(map,visits){
  const button=document.createElement('button');
  button.type='button';button.id='trail-cards';button.hidden=true;
  map.querySelector('.map-heading').append(button);
  let dialog,index=0,items=[];
  function paint(step){
    index=(index+items.length+step)%items.length;
    const id=items[index],art=dialog.querySelector('img');
    art.alt=designs[id][0];art.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(print(id));
    dialog.querySelector('h2').textContent='Postcard '+(index+1)+' of '+items.length;
    for(const b of dialog.querySelectorAll('[data-shift]'))b.hidden=items.length===1;
  }
  button.onclick=()=>{
    items=[...visits()].filter(id=>Object.hasOwn(designs,id));
    if(!items.length)return;
    if(!dialog){
      dialog=document.createElement('dialog');dialog.id='trail-album';dialog.setAttribute('aria-label','Your garden postcards');
      dialog.innerHTML='<header><h2 aria-live="polite"></h2><button type="button" autofocus>Close</button></header><img/><footer><button type="button" data-shift="-1">Previous</button><button type="button" id="save-print">Save card</button><button type="button" data-shift="1">Next</button></footer>';
      document.body.append(dialog);
      dialog.querySelector('header button').onclick=()=>dialog.close();
      dialog.onkeydown=e=>{
        e.stopPropagation();
        if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();paint(e.key==='ArrowLeft'?-1:1);}
      };
      for(const b of dialog.querySelectorAll('[data-shift]'))b.onclick=()=>paint(+b.dataset.shift);
      dialog.querySelector('#save-print').onclick=()=>{
        const image=dialog.querySelector('img'),doc=window.frameElement?parent.document:document;
        const link=doc.createElement('a');link.download='Garden-'+items[index]+'.png';
        const canvas=document.createElement('canvas');canvas.width=1440;canvas.height=960;
        try{
          if(!image.naturalWidth)throw Error();
          canvas.getContext('2d').drawImage(image,0,0);
          link.href=canvas.toDataURL('image/png');
        }catch{link.download=link.download.replace('.png','.svg');link.href=image.src;}
        doc.body.append(link);link.click();link.remove();
      };
    }
    index=items.length-1;paint(0);dialog.showModal();
  };
  return count=>{
    button.hidden=!count;
    button.textContent='Postcards · '+count+'/5';
  };
}
