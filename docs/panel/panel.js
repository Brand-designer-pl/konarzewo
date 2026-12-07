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
// Percent bounds of each roof half on the public Szreniawa selection plan.
const szreniawaUnits = [
 [79, 1, 15.5, 24.2029, 5.9167, 15.3623],
 [79, 2, 21.4167, 24.2029, 6, 15.3623],
 [78, 1, 36.5833, 24.2029, 5.6667, 15.3623],
 [78, 2, 42.25, 24.2029, 5.9167, 15.3623],
 [77, 1, 57.3333, 24.2029, 5.75, 15.3623],
 [77, 2, 63.0833, 24.2029, 6.25, 15.3623],
 [76, 1, 77.9167, 24.2029, 6, 15.3623],
 [76, 2, 83.9167, 24.2029, 6.4167, 15.3623],
 [83, 1, 15.0833, 61.1594, 6.0833, 14.4928],
 [83, 2, 21.1667, 61.1594, 6.1667, 14.4928],
 [82, 1, 36.4167, 61.0145, 5.6667, 14.6377],
 [82, 2, 42.0833, 61.0145, 5.9167, 14.6377],
 [81, 1, 57.4167, 61.0145, 5.5833, 14.6377],
 [81, 2, 63, 61.0145, 6.3333, 14.6377],
 [80, 1, 78, 61.1594, 6.1667, 14.4928],
 [80, 2, 84.1667, 61.1594, 6.3333, 14.4928],
].map(([plot, number, left, top, width, height]) => {
 const right = left + width;
 const bottom = top + height;
 return {
  id: `szreniawa-7-${plot}-${number}`,
  label: `${plot}/${number}`,
  x: left + width / 2,
  y: top + height / 2,
  clip: `polygon(${left}% ${top}%, ${right}% ${top}%, ${right}% ${bottom}%, ${left}% ${bottom}%)`,
 };
});
const unitPhotoMaps = new Map([
 ['Szreniawa', {photo: '../szreniawa/assets/szreniawa-sportowa.webp?v=gladki1', ratio: '1600 / 920', units: szreniawaUnits, selectedPinOnly: true}],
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
