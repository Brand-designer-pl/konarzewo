(()=>{'use strict';let csrf='',offers=[];const $=s=>document.querySelector(s);const labels={available:'Dostępny',reserved:'Zarezerwowany',sold:'Sprzedany',pending:'Do potwierdzenia'};const money=n=>n===null?'Cena do potwierdzenia':new Intl.NumberFormat('pl-PL',{maximumFractionDigits:0}).format(n)+' zł';const message=t=>{$('#message').textContent=t};
async function api(path,options={}){const response=await fetch('../api/'+path,{credentials:'same-origin',...options,headers:{'Content-Type':'application/json','X-CSRF-Token':csrf,...options.headers}});let result;try{result=await response.json()}catch{throw Error('Panel nie jest jeszcze podłączony do usługi zapisu. Wersja GitHub Pages wymaga uruchomienia serwera panelu.')}if(!response.ok){if(response.status===401&&path!=='login')showLogin();throw Error(result.error||'Nie udało się zapisać zmian.')}return result;}
function setProfile(user){const name=user?.name||'Administrator';$('#profile-name').textContent=name;$('#profile-name').title=user?.email||'';$('#profile-avatar').textContent=name.split(/\s+/).map(s=>s[0]).slice(0,2).join('').toUpperCase();}
function showLogin(){document.body.classList.remove('authenticated');$('#login').hidden=false;$('#dashboard').hidden=true;$('#logout').hidden=true;csrf='';offers=[];$('#offers').replaceChildren();}
const szreniawaPhoto = '../szreniawa/assets/osiedle-sportowa.webp';
const investmentImages = new Map([
 ['Mosina', '../mosina/assets/oferta-front.jpg'],
 ['Sierniki', '../sierniki/assets/oferta-01.webp'],
 ['Szreniawa', szreniawaPhoto],
 ['Konarzewo', '../assets/start.webp'],
 ['Kamionki', '../kamionki/assets/oferta-04.jpg'],
]);
const existingRoutes = new Map([
 ['Mosina', '#investment-mosina'],
 ['Sierniki', '#investment-sierniki'],
 ['Szreniawa', '#investment-szreniawa'],
 ['Konarzewo', '#investment-konarzewo'],
 ['Kamionki', '#investment-kamionki'],
]);
function investmentRoute(name){
 return existingRoutes.get(name) ?? '#investment/name/'+encodeURIComponent(name);
}
function investmentImage(image,name){
 const photo=investmentImages.get(name);
 image.src=photo ?? '../assets/mario-bud-logo.svg';
 image.alt=photo?'Inwestycja '+name:'';
 if(!photo)image.style.objectFit='contain';
}
function renderInvestmentNav(investments){
 const nav=$('.sidebar nav');
 nav.querySelectorAll('.investment-nav').forEach(link=>link.remove());
 for(const [name,units] of investments){
  const link=document.createElement('a');
  link.className='investment-nav';
  link.href=investmentRoute(name);
  const count=document.createElement('span');
  count.textContent=String(units.length).padStart(2,'0');
  link.append(document.createTextNode(name+' '),count);
  nav.append(link);
 }
}
function renderInvestments(root,investments){const grid=document.createElement('div');grid.className='admin-investment-grid';root.append(grid);for(const [name,units] of investments){const card=document.createElement('a');card.className='admin-investment-card';card.href=investmentRoute(name);card.innerHTML='<div class="investment-photo"><img width="800" height="500" alt=""><span class="investment-count"></span></div><div class="investment-copy"><p class="eyebrow">INWESTYCJA MARIO-BUD</p><div class="investment-name"><h2></h2><span aria-hidden="true">↗</span></div><p class="investment-availability"></p><div class="investment-card-bottom"><strong></strong><span>Zarządzaj lokalami →</span></div></div>';const img=card.querySelector('img');investmentImage(img,name);img.decoding='async';card.querySelector('h2').textContent=name;card.querySelector('.investment-count').textContent=units.length===1?'1 lokal':units.length+' lokale';card.querySelector('.investment-availability').textContent=Object.entries(labels).map(([status,label])=>label+': '+units.filter(o=>o.status===status).length).join(' · ');const prices=units.map(o=>o.price).filter(Number.isFinite);card.querySelector('strong').textContent=prices.length?'od '+money(Math.min(...prices)):'Cena do potwierdzenia';grid.append(card);}}
// From the open end of ul. Sportowa, the two rows recede from plots 79 and 83.
const szreniawaFootprints = [
 // Plot, then the visible silhouettes of units 1 (near) and 2 (far).
 [79, [[422,815],[486,713],[540,621],[683,660],[793,711],[756,820],[744,900],[464,900]],
       [[540,621],[652,537],[713,581],[782,596],[801,640],[793,711],[683,660]]],
 [78, [[591,505],[633,451],[684,385],[773,403],[854,447],[838,505],[826,576],[612,576]],
       [[684,385],[753,333],[788,352],[852,379],[868,423],[854,447],[773,403]]],
 [77, [[694,334],[725,297],[757,258],[830,276],[894,303],[884,336],[879,393],[710,393]],
       [[757,258],[808,210],[843,231],[896,243],[906,272],[894,303],[830,276]]],
 [76, [[758,220],[784,190],[807,155],[872,168],[924,193],[915,220],[912,267],[769,267]],
       [[807,155],[855,122],[884,142],[924,149],[933,172],[924,193],[872,168]]],
 [83, [[1647,815],[1581,713],[1526,621],[1383,660],[1273,711],[1310,820],[1324,900],[1606,900]],
       [[1526,621],[1414,537],[1353,581],[1284,596],[1265,640],[1273,711],[1383,660]]],
 [82, [[1478,505],[1436,451],[1385,385],[1296,403],[1215,447],[1231,505],[1243,576],[1457,576]],
       [[1385,385],[1316,333],[1281,352],[1217,379],[1201,423],[1215,447],[1296,403]]],
 [81, [[1377,334],[1346,297],[1314,258],[1241,276],[1177,303],[1187,336],[1192,393],[1361,393]],
       [[1314,258],[1263,210],[1228,231],[1175,243],[1165,272],[1177,303],[1241,276]]],
 [80, [[1313,220],[1287,190],[1264,155],[1199,168],[1147,193],[1156,220],[1159,267],[1302,267]],
       [[1264,155],[1216,122],[1187,142],[1147,149],[1138,172],[1147,193],[1199,168]]],
];
const szreniawaUnits = szreniawaFootprints.flatMap(([plot, ...halves]) =>
 halves.map((points, index) => {
  const number = index + 1;
  const center = axis => points.reduce((sum, point) => sum + point[axis], 0) / points.length;
  return {
   id: `szreniawa-7-${plot}-${number}`,
   label: `${plot}/${number}`,
   x: center(0) / 2048 * 100,
   y: center(1) / 1143 * 100,
   clip: 'polygon(' + points.map(([x, y]) => `${x / 2048 * 100}% ${y / 1143 * 100}%`).join(',') + ')',
  };
 })
);
const unitPhotoMaps = new Map([
 ['Szreniawa', {photo: szreniawaPhoto, ratio: '2048 / 1143', units: szreniawaUnits, selectedPinOnly: true}],
 ['Kamionki', {
  photo: '../kamionki/assets/front-wybor.webp', ratio: '2752 / 1536',
  units: [
   {id: 'kamionki', label: 'Lewy', x: 32, clip: 'polygon(13.7% 17.5%,50% 17.5%,50% 79%,13.7% 79%)'},
   {id: 'kamionki-prawy', label: 'Prawy', x: 68, clip: 'polygon(50% 17.5%,86.3% 17.5%,86.3% 79%,50% 79%)'},
  ],
 }],
 ['Mosina', {
  photo: '../mosina/assets/oferta-front.jpg', ratio: '4 / 3',
  units: [
   {id: 'mosina-a1', label: 'A1', x: 25, mask: 'a1'},
   {id: 'mosina-a2', label: 'A2', x: 45, mask: 'a2'},
   {id: 'mosina-b1', label: 'B1', x: 70, mask: 'b1'},
  ],
 }],
 ['Sierniki', {
  photo: '../sierniki/assets/oferta-03.webp', ratio: '16 / 9',
  units: [
   {id: 'sierniki-lewy-1', label: 'L1', x: 16, clip: 'polygon(13% 20%,25% 20%,25% 63%,7.4% 63%,7.4% 34%)'},
   {id: 'sierniki-lewy-2', label: 'L2', x: 33, clip: 'polygon(25% 20%,40% 20%,42.5% 34%,41.5% 63%,25% 63%)'},
   {id: 'sierniki', label: 'P1', x: 67, clip: 'polygon(60% 20%,75% 20%,75% 63%,58% 63%,58% 34%)'},
   {id: 'sierniki-prawy-2', label: 'P2', x: 84, clip: 'polygon(75% 20%,89% 20%,92.5% 34%,91.6% 63%,75% 63%)'},
  ],
 }],
]);

function offerUnitVisual(offer) {
 const konarzewo = unitMiniature(offer);
 if (konarzewo) return konarzewo;

 const figure = document.createElement('figure');
 figure.className = 'unit-miniature';
 const caption = document.createElement('figcaption');
 caption.textContent = offer.name;
 const layout = unitPhotoMaps.get(offer.investment);
 const selected = layout?.units.find(unit => unit.id === offer.id);
 const map = document.createElement('div');

 if (selected) {
  map.className = 'unit-mini-map unit-mini-map--photo';
  map.style.setProperty('--mini-ratio', layout.ratio);
  if (selected.mask) map.dataset.mosinaUnit = selected.mask;
  if (selected.clip) map.style.setProperty('--mini-clip', selected.clip);
  map.setAttribute('role', 'img');
  map.setAttribute('aria-label', offer.investment + '. Wyróżniono: ' + offer.name + '.');
  for (const style of ['mini-gray', 'mini-color']) {
   const image = document.createElement('img');
   image.className = style;
   image.src = layout.photo;
   image.alt = '';
   image.loading = 'lazy';
   image.decoding = 'async';
   map.append(image);
  }
  for (const unit of layout.selectedPinOnly ? [selected] : layout.units) {
   const pin = document.createElement('span');
   pin.className = 'mini-unit-label' + (unit === selected ? ' is-selected' : '');
   pin.textContent = unit.label;
   pin.style.left = unit.x + '%';
   if (unit.y != null) pin.style.top = unit.y + '%';
   pin.setAttribute('aria-hidden', 'true');
   map.append(pin);
  }
 } else {
  map.className = 'unit-mini-outline';
  map.setAttribute('aria-label', 'Oznaczenia lokali w inwestycji ' + offer.investment);
  for (const unit of offers.filter(candidate => candidate.investment === offer.investment)) {
   const pin = document.createElement('span');
   pin.className = 'mini-outline-label';
   pin.textContent = unit.name;
   if (unit.id === offer.id) pin.setAttribute('aria-current', 'true');
   map.append(pin);
  }
 }

 figure.append(map, caption);
 return figure;
}

function unitMiniature(offer){const bounds={a1:[5.3,24.1],a2:[24.1,45.8],b1:[45.8,64.3],b2:[64.3,85.8]};if(offer.investment!=='Konarzewo'||!bounds[offer.id])return null;const [left,right]=bounds[offer.id];const figure=document.createElement('figure');figure.className='unit-miniature';const map=document.createElement('div');map.className='unit-mini-map';map.setAttribute('role','img');map.setAttribute('aria-label','Widok Konarzewa z góry. Kolorem zaznaczono budynek i działkę lokalu '+offer.name.replace(/^Lokal /,'')+'.');map.style.setProperty('--mini-clip',`polygon(${left}% 15.6%,${right}% 15.6%,${right}% 77.8%,${left}% 77.8%)`);map.innerHTML='<img class="mini-clay" src="../konarzewo/assets/osiedle-clay.webp" width="1672" height="941" alt="" loading="lazy" decoding="async"><img class="mini-color" src="../konarzewo/assets/osiedle-color.webp" width="1672" height="941" alt="" loading="lazy" decoding="async">';for(const [id,range] of Object.entries(bounds)){const pin=document.createElement('span');pin.className='mini-unit-label'+(id===offer.id?' is-selected':'');pin.textContent=offers.find(o=>o.id===id)?.name.replace(/^Lokal /,'')||id.toUpperCase();pin.setAttribute('aria-hidden','true');pin.style.left=((range[0]+range[1])/2*1.12972973)+'%';map.append(pin);}const caption=document.createElement('figcaption');caption.textContent='Lokal '+offer.name.replace(/^Lokal /,'')+' · budynek '+offer.id[0].toUpperCase()+' · '+(offer.id.endsWith('1')?'lewa':'prawa')+' część';figure.append(map,caption);return figure;}
function render(){
 const investments=new Map();
 for(const offer of offers){
  if(!investments.has(offer.investment))investments.set(offer.investment,[]);
  investments.get(offer.investment).push(offer);
 }
 renderInvestmentNav(investments);
 const root=$('#offers');root.replaceChildren();
 const selected=[...investments.keys()].find(name=>location.hash===investmentRoute(name));
 const visible=investments.get(selected)??offers;
 const cover=$('#investment-cover');
 cover.replaceChildren();
 if(selected==='Szreniawa'){
  const image=document.createElement('img');
  investmentImage(image,selected);
  image.alt='Wizualizacja osiedla przy ul. Sportowej w Szreniawie z lotu ptaka';
  image.width=2048;
  image.height=1143;
  image.decoding='async';
  cover.append(image);
 }
 $('#dashboard-title').textContent=selected||'Twoje inwestycje';$('#dashboard-description').textContent=selected?'Ceny i dostępność lokali w wybranej inwestycji.':'Wybierz lokalizację, aby zarządzać jej ofertą.';$('#units-heading').hidden=!selected;const context=$('#investment-context');context.replaceChildren();document.querySelectorAll('.sidebar nav a').forEach(a=>{const active=selected?a.hash===investmentRoute(selected):a.hash==='#dashboard';a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});if(selected){const back=document.createElement('a');back.className='back-investments';back.href='#dashboard';back.textContent='← Wszystkie inwestycje';context.append(back);const banner=document.createElement('div');banner.className='selected-investment';const image=document.createElement('img');investmentImage(image,selected);image.width=180;image.height=100;const copy=document.createElement('div');const label=document.createElement('p');label.className='eyebrow';label.textContent='WYBRANA LOKALIZACJA';const name=document.createElement('h2');name.textContent=selected;const count=document.createElement('p');count.textContent=visible.length===1?'1 lokal w inwestycji':visible.length+' lokale w inwestycji';copy.append(label,name,count);if(selected!=='Szreniawa')banner.append(image);banner.append(copy);context.append(banner);}$('#stats').replaceChildren();for(const [status,label] of Object.entries(labels)){const div=document.createElement('div');div.className='stat';const strong=document.createElement('strong');strong.textContent=visible.filter(o=>o.status===status).length;div.append(strong,document.createTextNode(label));$('#stats').append(div)}
if(!selected){renderInvestments(root,investments);return;}const grid=document.createElement('div');grid.className='offer-grid';root.append(grid);for(const offer of visible){const form=document.createElement('form');form.className='offer';form.innerHTML='<div class="offer-top"><h3></h3><span class="badge"></span></div><p class="metrics"></p><div class="fields"><label>Cena lokalu (zł)<input name="price" type="number" min="1" max="100000000" step="1" required></label><label>Status<select name="status"><option value="available">Dostępny</option><option value="reserved">Zarezerwowany</option><option value="sold">Sprzedany</option></select></label></div><div class="save-row"><small class="per-meter"></small><button type="submit">Zapisz zmiany</button></div><details><summary>Historia zmian ceny</summary><ul></ul><p>Historia obejmuje zmiany zapisane w tym panelu.</p></details>';
form.prepend(offerUnitVisual(offer));form.querySelector('h3').textContent=offer.name;const badge=form.querySelector('.badge');badge.textContent=labels[offer.status];badge.classList.add(offer.status);const metrics=[offer.area==null?'Metraż do potwierdzenia':offer.area.toLocaleString('pl-PL')+' m²'+(offer.areaConfirmationPending?' (do potwierdzenia)':'')];
if(offer.plot!=null)metrics.push('część działki '+(offer.plotApproximate?'ok. ':'')+offer.plot+' m²');
if(offer.address)metrics.push(offer.address);
if(offer.address&&offer.parcel)metrics.push('nr działki '+offer.parcel);
form.querySelector('.metrics').textContent=metrics.join(' · ');
if(offer.investment==='Mosina'||offer.discovered===true){
 form.elements.price.required=false;
 form.elements.status.add(new Option(labels.pending,'pending'));
}
form.elements.price.value=offer.price??'';
form.elements.status.value=offer.status;
form.querySelector('.per-meter').textContent=offer.price&&offer.area?new Intl.NumberFormat('pl-PL',{minimumFractionDigits:2,maximumFractionDigits:2}).format(offer.price/offer.area)+' zł / m²':'';
const history=form.querySelector('ul');if(!offer.history.length){const li=document.createElement('li');li.textContent='Brak zapisanych zmian ceny.';history.append(li)}for(const entry of [...offer.history].reverse()){const li=document.createElement('li');li.textContent=new Date(entry.at).toLocaleString('pl-PL')+' · '+money(entry.oldPrice)+' → '+money(entry.price);history.append(li)}
form.addEventListener('submit',async e=>{e.preventDefault();if(!form.reportValidity())return;const button=form.querySelector('button');button.disabled=true;try{const result=await api('offers/'+offer.id,{method:'PATCH',body:JSON.stringify({price:form.elements.price.valueAsNumber||null,status:form.elements.status.value,version:offer.version})});offers=offers.map(o=>o.id===offer.id?result.offer:o);render();message('Zapisano zmiany: '+offer.investment+' — '+offer.name+'.')}catch(error){message(error.message)}finally{button.disabled=false}});grid.append(form)}}
async function load(){offers=(await api('offers')).offers;document.body.classList.add('authenticated');$('#login').hidden=true;$('#dashboard').hidden=false;$('#logout').hidden=false;render();}
$('#login-form').addEventListener('submit',async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('button');button.disabled=true;try{const session=await api('login',{method:'POST',body:JSON.stringify({email:form.elements.email.value,password:form.elements.password.value,remember:form.elements.remember.checked})});csrf=session.csrf;setProfile(session.user);form.elements.password.value='';await load();message('')}catch(error){message(error.message)}finally{button.disabled=false}});
$('#logout').addEventListener('click',async()=>{try{await api('logout',{method:'POST',body:'{}'});showLogin();message('Wylogowano.')}catch(error){message(error.message)}});
window.addEventListener('hashchange',()=>{if($('#dashboard').hidden)return;message('');render();window.scrollTo(0,0);$('#dashboard-title').focus({preventScroll:true});});
(async()=>{try{const session=await api('session');csrf=session.csrf;setProfile(session.user);await load()}catch(error){if(!error.message.includes('Zaloguj się'))message(error.message)}})();})();
