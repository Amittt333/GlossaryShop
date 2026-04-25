// ── PRODUCTS DATA ──
const PRODUCTS = [
  {id:1,name:"Aurora Glossary",cat:"glossaries",price:349,rating:4.9,reviews:128,badge:"Bestseller",
   desc:"A premium hand-stitched glossary with 200 pages of cream-toned paper. Perfect for students and professionals who appreciate the art of writing. Features a ribbon bookmark, lay-flat binding, and soft-touch matte cover.",
   color:"#f5e6d3",emoji:"📒"},
  {id:2,name:"Mist Notebook A5",cat:"notebooks",price:249,rating:4.8,reviews:96,badge:"New",
   desc:"Ultra-thin lined notebook with 160 GSM paper. The Mist collection features pastel covers that resist wear and tear. Ideal for journaling, note-taking, or sketching.",
   color:"#d6e8f5",emoji:"📓"},
  {id:3,name:"Velvet Pen Set",cat:"pens",price:599,rating:4.7,reviews:74,badge:"Premium",
   desc:"Set of 6 gel pens with ultra-smooth 0.5mm tips. Vibrant, quick-dry ink that doesn't bleed through pages. Comes in a magnetic closure case.",
   color:"#ead6f5",emoji:"✒️"},
  {id:4,name:"Bloom Planner 2025",cat:"notebooks",price:449,rating:4.9,reviews:211,badge:"Trending",
   desc:"Dated weekly planner with habit trackers, mood logs, and goal-setting spreads. Floral-embossed cover. 12 months of curated layouts designed by artists.",
   color:"#f5d6e8",emoji:"📅"},
  {id:5,name:"Scholar Glossary Pro",cat:"glossaries",price:399,rating:4.6,reviews:83,badge:null,
   desc:"Engineered for heavy academic use. 240 thick pages with subject dividers, index tabs, and a built-in ruler. The cover is water-resistant and wipe-clean.",
   color:"#d6f5e8",emoji:"📒"},
  {id:6,name:"Marble Desk Set",cat:"accessories",price:799,rating:4.8,reviews:52,badge:"Limited",
   desc:"Complete desk organizer set with pen holder, card tray, sticky note dispenser, and a small plant pot. Faux marble finish. Elevates any study or work setup.",
   color:"#f5f0d6",emoji:"🖇️"},
  {id:7,name:"Cloud Sticky Notes",cat:"accessories",price:149,rating:4.5,reviews:167,badge:null,
   desc:"Pack of 5 pastel-colored sticky note pads, 100 sheets each. Die-cut cloud shapes. Perfect for color-coded notes and reminders.",
   color:"#d6eaf5",emoji:"📌"},
  {id:8,name:"Ink & Soul Fountain Pen",cat:"pens",price:899,rating:5.0,reviews:39,badge:"Exclusive",
   desc:"Brass-tipped fountain pen with a flexible nib for expressive writing. Comes with 2 ink cartridges and a velvet pouch. A collectible for stationery lovers.",
   color:"#f5d6d6",emoji:"🖋️"},
];

// ── CART ──
const Cart = {
  get(){try{return JSON.parse(localStorage.getItem('gs')||'[]')}catch{return[]}},
  save(c){localStorage.setItem('gs',JSON.stringify(c));Cart.badge()},
  add(p,q=1){
    const c=Cart.get();
    const x=c.find(i=>i.id===p.id);
    if(x)x.qty+=q;else c.push({...p,qty:q});
    Cart.save(c);toast(`${p.name} added to cart ✓`,'ok');
  },
  remove(id){Cart.save(Cart.get().filter(i=>i.id!==id))},
  upd(id,q){const c=Cart.get();const x=c.find(i=>i.id===id);if(x){x.qty=Math.max(1,q);Cart.save(c)}},
  total(){return Cart.get().reduce((s,i)=>s+i.price*i.qty,0)},
  count(){return Cart.get().reduce((s,i)=>s+i.qty,0)},
  badge(){
    const b=document.getElementById('cbadge');
    const c=Cart.count();
    b.textContent=c;b.style.display=c>0?'flex':'none';
  }
};

// ── TOAST ──
let tt;
function toast(msg,type=''){
  const el=document.getElementById('toast');
  el.textContent=msg;el.className='toast '+type;
  el.classList.add('show');
  clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('show'),3000);
}

// ── NAV ──
window.addEventListener('scroll',()=>document.getElementById('nav').classList.toggle('scrolled',scrollY>20));

function toggleMob(){
  document.getElementById('mobMenu').classList.toggle('open');
  document.body.style.overflow=document.getElementById('mobMenu').classList.contains('open')?'hidden':'';
}

// ── PAGE ROUTING ──
let shopCat='all',shopQ='',detailQty=1,detailProd=null;

function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.getElementById('page-'+id).classList.add('active');
  document.querySelectorAll('.nav-links li').forEach(l=>l.classList.remove('active'));
  const nl=document.getElementById('nl-'+id);if(nl)nl.classList.add('active');
  window.scrollTo(0,0);
  if(id==='cart')renderCart();
  if(id==='shop')renderShop();
  if(id==='home'){renderFeatured();initReveal()}
  document.getElementById('mobMenu').classList.remove('open');
  document.body.style.overflow='';
}

function goHome(){showPage('home')}

// ── CARD BUILDER ──
function badgeClass(b){
  const m={Bestseller:'b-best',New:'b-new',Trending:'b-trend',Limited:'b-lim',Premium:'b-prem',Exclusive:'b-excl'};
  return m[b]||'';
}
function stars(r){return'★'.repeat(Math.floor(r))+(r%1>=.5?'½':'')}

function buildCard(p){
  return`<div class="pcard rev" onclick="openDetail(${p.id})">
    <div class="pimg" style="background:${p.color}22">
      ${p.badge?`<div class="pbadge ${badgeClass(p.badge)}">${p.badge}</div>`:''}
      <span>${p.emoji}</span>
      <div class="povl"><button class="qadd-btn" onclick="event.stopPropagation();Cart.add(PRODUCTS.find(x=>x.id===${p.id}))">+ Add to Cart</button></div>
    </div>
    <div class="pinfo">
      <div class="pcat">${p.cat}</div>
      <div class="pname">${p.name}</div>
      <div class="pstars">${stars(p.rating)}<span>(${p.reviews})</span></div>
      <div class="pfooter">
        <div class="pprice"><sup>₹</sup>${p.price}</div>
        <button class="padd-btn" onclick="event.stopPropagation();Cart.add(PRODUCTS.find(x=>x.id===${p.id}))" title="Add to cart">+</button>
      </div>
    </div>
  </div>`;
}

// ── HOME FEATURED ──
function renderFeatured(){
  document.getElementById('feat-grid').innerHTML=PRODUCTS.slice(0,4).map(buildCard).join('');
  initReveal();
}

// ── SHOP ──
function renderShop(){
  let list=PRODUCTS;
  if(shopCat!=='all')list=list.filter(p=>p.cat===shopCat);
  if(shopQ)list=list.filter(p=>p.name.toLowerCase().includes(shopQ)||p.desc.toLowerCase().includes(shopQ));
  document.getElementById('shop-grid').innerHTML=list.length
    ?list.map(buildCard).join('')
    :'<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--ink-muted)">No products found.</div>';
  document.getElementById('pcnt').textContent=list.length;
  initReveal();
}

function shopFilter(el,cat){
  shopCat=cat;
  document.querySelectorAll('.ftab').forEach(t=>t.classList.remove('active'));
  el.classList.add('active');
  renderShop();
}

function shopSearch(q){
  shopQ=q.toLowerCase();
  renderShop();
}

function filterShop(cat){
  shopCat=cat;shopQ='';
  document.getElementById('s-input').value='';
  document.querySelectorAll('.ftab').forEach(t=>{
    t.classList.toggle('active',t.dataset.cat===cat);
  });
  showPage('shop');
}

// ── PRODUCT DETAIL ──
function openDetail(id){
  detailProd=PRODUCTS.find(p=>p.id===id);
  detailQty=1;
  renderDetail();
  showPage('detail');
}

function renderDetail(){
  const p=detailProd;
  document.getElementById('detail-content').innerHTML=`
    <div class="detail-img" style="background:${p.color}22">${p.emoji}</div>
    <div>
      ${p.badge?`<div class="detail-badge">${p.badge}</div>`:''}
      <div style="font-size:.7rem;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-muted);margin-bottom:.4rem">${p.cat}</div>
      <h1 class="detail-name">${p.name}</h1>
      <div class="detail-rating">
        <span class="stars">${stars(p.rating)}</span>
        <span class="rev">${p.rating} (${p.reviews} reviews)</span>
      </div>
      <div class="detail-price">₹${p.price}</div>
      <p class="detail-desc">${p.desc}</p>
      <div class="qty-row">
        <button class="qbtn" onclick="changeQty(-1)">−</button>
        <div class="qnum" id="qnum">1</div>
        <button class="qbtn" onclick="changeQty(1)">+</button>
      </div>
      <div class="detail-actions">
        <button class="btn btn-dark" onclick="addDetailToCart()">Add to Cart</button>
        <button class="btn btn-outline" onclick="showPage('cart')">View Cart</button>
      </div>
      <div class="detail-perks">
        <div class="perk"><span>🚚</span> Free delivery on orders above ₹500</div>
        <div class="perk"><span>🔄</span> Easy 7-day returns</div>
        <div class="perk"><span>✦</span> Authenticity guaranteed</div>
      </div>
    </div>`;
}

function changeQty(d){
  detailQty=Math.max(1,detailQty+d);
  const el=document.getElementById('qnum');
  if(el)el.textContent=detailQty;
}

function addDetailToCart(){
  if(detailProd)Cart.add(detailProd,detailQty);
}

// ── CART RENDER ──
function renderCart(){
  const cart=Cart.get();
  const ci=document.getElementById('cart-items');
  const es=document.getElementById('empty-state');
  const sb=document.getElementById('sum-box');
  const oc=document.getElementById('order-confirm');
  oc.style.display='none';

  if(!cart.length){
    ci.innerHTML='';
    es.style.display='block';
    sb.style.display='none';
    return;
  }
  es.style.display='none';
  sb.style.display='block';

  ci.innerHTML=cart.map((it,i)=>`
    <div class="citem" style="animation:fadeUp .4s ease ${i*.07}s both">
      <div class="cimg" style="background:${it.color||'#f5e6d3'}22">${it.emoji||'📦'}</div>
      <div>
        <div class="cname">${it.name}</div>
        <div class="ccat">${it.cat}</div>
        <div class="ccontrols">
          <button class="cqbtn" onclick="cartQty(${it.id},${it.qty-1})">−</button>
          <span class="cqn">${it.qty}</span>
          <button class="cqbtn" onclick="cartQty(${it.id},${it.qty+1})">+</button>
        </div>
      </div>
      <div class="cright">
        <span class="cprice">₹${(it.price*it.qty).toLocaleString('en-IN')}</span>
        <button class="rmbtn" onclick="cartRemove(${it.id})">✕</button>
      </div>
    </div>`).join('');

  const sub=Cart.total();
  const ship=sub>500?0:49;
  document.getElementById('s-sub').textContent='₹'+sub.toLocaleString('en-IN');
  document.getElementById('s-ship').textContent=ship===0?'FREE':'₹'+ship;
  document.getElementById('s-tot').textContent='₹'+(sub+ship).toLocaleString('en-IN');
}

function cartQty(id,q){Cart.upd(id,q);renderCart()}
function cartRemove(id){Cart.remove(id);renderCart();toast('Item removed','')}

function checkout(){
  const cart=Cart.get();
  if(!cart.length)return;
  const btn=document.getElementById('checkout-btn');
  btn.textContent='Placing Order…';btn.disabled=true;
  setTimeout(()=>{
    Cart.save([]);
    renderCart();
    document.getElementById('order-confirm').style.display='block';
    document.getElementById('sum-box').style.display='none';
    const oid='GS-'+Math.random().toString(36).substr(2,6).toUpperCase();
    toast(`Order ${oid} placed! 🎉`,'ok');
    btn.textContent='Place Order';btn.disabled=false;
  },1200);
}

// ── SCROLL REVEAL ──
function initReveal(){
  const obs=new IntersectionObserver(entries=>{
    entries.forEach((e,i)=>{
      if(e.isIntersecting){
        setTimeout(()=>e.target.classList.add('vis'),i*75);
        obs.unobserve(e.target);
      }
    });
  },{threshold:.1,rootMargin:'0px 0px -30px 0px'});
  document.querySelectorAll('.rev:not(.vis)').forEach(el=>obs.observe(el));
}


// ── PRODUCTS STORAGE (localStorage override) ──
const STORAGE_KEY = 'gs_products';

function loadProducts() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.length) { PRODUCTS.length = 0; PRODUCTS.push(...parsed); }
    }
  } catch(e) {}
}

function saveProducts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(PRODUCTS));
}

// ── ADMIN STATE ──
let selEmoji = '📒';
let selColor = '#f5e6d3';

function openAdmin() {
  renderAdmList();
  resetForm();
  document.getElementById('adm-overlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeAdmin() {
  document.getElementById('adm-overlay').classList.remove('open');
  document.body.style.overflow = '';
}

function closeAdminIfOutside(e) {
  if (e.target === document.getElementById('adm-overlay')) closeAdmin();
}

function renderAdmList() {
  const el = document.getElementById('adm-list');
  if (!PRODUCTS.length) {
    el.innerHTML = '<p style="font-size:.85rem;color:var(--ink-muted);padding:.5rem 0">No products yet. Add one below.</p>';
    return;
  }
  el.innerHTML = PRODUCTS.map(p => `
    <div class="adm-item">
      <div class="adm-item-ico">${p.emoji}</div>
      <div class="adm-item-info">
        <div class="adm-item-name">${p.name}</div>
        <div class="adm-item-meta">${p.cat} · ₹${p.price}${p.badge ? ' · ' + p.badge : ''}</div>
      </div>
      <div class="adm-item-actions">
        <button class="aibtn edit" onclick="editProduct(${p.id})">✏️ Edit</button>
        <button class="aibtn del" onclick="deleteProduct(${p.id})">🗑️</button>
      </div>
    </div>`).join('');
}

function pickEmoji(el) {
  document.querySelectorAll('.epick').forEach(e => e.classList.remove('sel'));
  el.classList.add('sel');
  selEmoji = el.dataset.e;
}

function pickColor(el) {
  document.querySelectorAll('.cpick').forEach(e => e.classList.remove('sel'));
  el.classList.add('sel');
  selColor = el.dataset.c;
}

function resetForm() {
  document.getElementById('edit-id').value = '';
  document.getElementById('f-name').value = '';
  document.getElementById('f-price').value = '';
  document.getElementById('f-cat').value = '';
  document.getElementById('f-badge').value = '';
  document.getElementById('f-desc').value = '';
  selEmoji = '📒'; selColor = '#f5e6d3';
  document.querySelectorAll('.epick').forEach((e,i) => e.classList.toggle('sel', i===0));
  document.querySelectorAll('.cpick').forEach((e,i) => e.classList.toggle('sel', i===0));
  document.getElementById('form-title').textContent = '➕ Add New Product';
}

function editProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  document.getElementById('edit-id').value = id;
  document.getElementById('f-name').value = p.name;
  document.getElementById('f-price').value = p.price;
  document.getElementById('f-cat').value = p.cat;
  document.getElementById('f-badge').value = p.badge || '';
  document.getElementById('f-desc').value = p.desc;
  selEmoji = p.emoji; selColor = p.color;
  document.querySelectorAll('.epick').forEach(e => e.classList.toggle('sel', e.dataset.e === p.emoji));
  document.querySelectorAll('.cpick').forEach(e => e.classList.toggle('sel', e.dataset.c === p.color));
  document.getElementById('form-title').textContent = '✏️ Edit Product';
  document.getElementById('adm-modal').scrollTop = document.getElementById('adm-modal').scrollHeight;
}

function deleteProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p || !confirm(`Delete "${p.name}"?`)) return;
  const idx = PRODUCTS.findIndex(x => x.id === id);
  PRODUCTS.splice(idx, 1);
  saveProducts();
  renderAdmList();
  renderFeatured(); renderShop();
  toast(`"${p.name}" deleted`, '');
}

function saveProduct() {
  const name = document.getElementById('f-name').value.trim();
  const price = parseInt(document.getElementById('f-price').value);
  const cat = document.getElementById('f-cat').value;
  const desc = document.getElementById('f-desc').value.trim();
  const badge = document.getElementById('f-badge').value || null;
  const editId = document.getElementById('edit-id').value;

  if (!name) { toast('Product name required', 'err'); return; }
  if (!price || price < 1) { toast('Valid price required', 'err'); return; }
  if (!cat) { toast('Select a category', 'err'); return; }
  if (!desc) { toast('Description required', 'err'); return; }

  if (editId) {
    // UPDATE
    const p = PRODUCTS.find(x => x.id === parseInt(editId));
    if (p) {
      p.name = name; p.price = price; p.cat = cat;
      p.desc = desc; p.badge = badge;
      p.emoji = selEmoji; p.color = selColor;
      toast(`"${name}" updated ✓`, 'ok');
    }
  } else {
    // ADD NEW
    const newId = PRODUCTS.length ? Math.max(...PRODUCTS.map(x => x.id)) + 1 : 1;
    PRODUCTS.push({ id: newId, name, cat, price, rating: 4.5, reviews: 0, badge, desc, color: selColor, emoji: selEmoji });
    toast(`"${name}" added ✓`, 'ok');
  }

  saveProducts();
  renderAdmList();
  renderFeatured();
  renderShop();
  resetForm();
}

// ── INIT ──
loadProducts();
Cart.badge();
renderFeatured();
renderShop();
initReveal();








async function saveProduct() {
  const name = document.getElementById('f-name').value.trim();
  const price = parseInt(document.getElementById('f-price').value);
  const cat = document.getElementById('f-cat').value;
  const desc = document.getElementById('f-desc').value.trim();
  const badge = document.getElementById('f-badge').value || null;
  const editId = document.getElementById('edit-id').value;

  const payload = { name, price, cat, desc, badge, color: selColor, emoji: selEmoji };

  if (editId) {
    // UPDATE
    await fetch(`/api/products/${editId}`, {
      method: 'PUT',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload)
    });
    toast(`"${name}" updated ✓`, 'ok');
  } else {
    // ADD
    await fetch('/api/products', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload)
    });
    toast(`"${name}" added ✓`, 'ok');
  }
  loadProducts(); // Refresh data from server
  resetForm();
}



async function saveProduct() {
  const name = document.getElementById('f-name').value.trim();
  const price = parseInt(document.getElementById('f-price').value);
  const cat = document.getElementById('f-cat').value;
  const desc = document.getElementById('f-desc').value.trim();
  const badge = document.getElementById('f-badge').value || null;
  const editId = document.getElementById('edit-id').value;

  const payload = { name, price, cat, desc, badge, color: selColor, emoji: selEmoji };

  if (editId) {
    // UPDATE
    await fetch(`/api/products/${editId}`, {
      method: 'PUT',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload)
    });
    toast(`"${name}" updated ✓`, 'ok');
  } else {
    // ADD
    await fetch('/api/products', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(payload)
    });
    toast(`"${name}" added ✓`, 'ok');
  }
  loadProducts(); // Refresh data from server
  resetForm();
}







async function deleteProduct(id) {
  if (!confirm("Are you sure?")) return;
  await fetch(`/api/products/${id}`, { method: 'DELETE' });
  toast('Product deleted', '');
  loadProducts();
}



