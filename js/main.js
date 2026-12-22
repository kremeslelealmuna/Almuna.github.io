(() => {
  // Ganti nomor ini dengan nomor WhatsApp kedai (format 62..., tanpa + atau spasi).
  const WHATSAPP_NUMBER = '628132150063';
  const root = document.getElementById('menuCatalog');
  const filters = document.getElementById('categoryFilters');
  const search = document.getElementById('menuSearch');
  const menu = window.AL_MUNA_MENU || [];
  let activeCategory = 'Semua';
  const logo = 'images/branding/logo-al-muna.png';
  // Foto hanya ditampilkan pada kategori makanan utama. Item di dalam accordion tetap tanpa foto.
  // Ganti file gambar dengan nama yang sama di images/menu/categories/ untuk memperbaruinya.
  const categoryPhotos = {
    'Mie Aceh': 'images/menu/categories/mie-aceh.png',
    'Mie Aceh Konglo Istimewa': 'images/menu/categories/konglo.png',
    'Nasi Goreng Bumbu Aceh': 'images/menu/categories/nasgor.png',
    'Nasi Goreng': 'images/menu/categories/bistik.png',
    'Martabak Telor Aceh': 'images/menu/categories/martabak.png',
    'Sarapan Pagi': 'images/menu/categories/lontong.png',
    'Masakan Khas Aceh': 'images/menu/categories/ayam.png',
    'Aneka Mie Bangladesh': 'images/menu/categories/bangladesh.png',
    'Kwetiaw': 'images/menu/categories/kwetiaw.png',
    'Roti Cane': 'images/menu/categories/cane.png',
    'Indomie Bumbu Aceh': 'images/menu/categories/indomie.png',
    'Bihun': 'images/menu/categories/bihun.png'
  };
  const formatPrice = value => typeof value === 'number' ? 'Rp ' + value.toLocaleString('id-ID') + '.000' : value;
  const waHref = item => {
    const msg = `Halo Kedai Aceh Al Muna, saya ingin memesan/bertanya tentang ${item}.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  };
  // Efek elemen timbul ketika masuk ke area layar. Aman untuk kategori yang dirender ulang.
  function setupScrollReveal(elements){
    const items = Array.from(elements || []);
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach(el => el.classList.add('is-revealed'));
      return;
    }
    if (!window.__alMunaRevealObserver) {
      window.__alMunaRevealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          // Jalankan ulang setiap kali elemen masuk/keluar viewport,
          // baik saat scroll turun maupun saat scroll naik.
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
          } else {
            entry.target.classList.remove('is-revealed');
          }
        });
      }, {threshold: 0.12, rootMargin: '0px 0px -35px 0px'});
    }
    items.forEach((el, i) => {
      el.classList.add('reveal-on-scroll');
      el.style.transitionDelay = `${Math.min(i % 4, 3) * 75}ms`;
      window.__alMunaRevealObserver.observe(el);
    });
  }

  function renderFilters(){
    filters.innerHTML = '';
    ['Semua', ...menu.map(c => c.category)].forEach(name => {
      const btn = document.createElement('button'); btn.className = 'filter-btn' + (activeCategory === name ? ' active' : '');
      btn.type = 'button'; btn.textContent = name; btn.addEventListener('click', () => { activeCategory = name; renderFilters(); renderMenu(); }); filters.appendChild(btn);
    });
  }
  function renderMenu(){
    const q = search.value.trim().toLocaleLowerCase('id');
    const sections = menu.map((cat, index) => {
      if (activeCategory !== 'Semua' && activeCategory !== cat.category) return null;
      const items = cat.items.filter(item => (cat.category + ' ' + item[0]).toLocaleLowerCase('id').includes(q));
      if (!items.length) return null;
      const section = document.createElement('section'); section.className = 'menu-category';
      const heading = document.createElement('button'); heading.className = 'category-title category-toggle'; heading.type = 'button'; heading.setAttribute('aria-expanded', 'false');
      const image = document.createElement('img'); image.className = 'category-logo'; image.src = logo; image.alt = 'Logo Al Muna';
      const text = document.createElement('div'); text.className = 'category-heading-copy'; const title = document.createElement('h3'); title.textContent = cat.category; text.appendChild(title);
      if (cat.subtitle){ const sub = document.createElement('p'); sub.textContent = cat.subtitle.replace('Harga menyesuaikan timbangan', 'Hubungi kedai untuk informasi harga'); text.appendChild(sub); }
      heading.append(image,text);
      if (categoryPhotos[cat.category]) {
        const photo = document.createElement('img');
        photo.className = 'category-photo ' + (categoryPhotos[cat.category].endsWith('.png') ? 'category-photo--cutout' : 'category-photo--stock');
        photo.src = categoryPhotos[cat.category];
        photo.alt = `Ilustrasi ${cat.category}`;
        photo.loading = 'lazy';
        photo.decoding = 'async';
        photo.referrerPolicy = 'no-referrer';
        photo.addEventListener('error', () => { photo.hidden = true; }, { once: true });
        heading.appendChild(photo);
      }
      section.appendChild(heading);
      const list = document.createElement('div'); list.className = 'menu-items'; list.id = `menu-list-${index}`; list.hidden = true; heading.setAttribute('aria-controls', list.id);
      heading.addEventListener('click', () => {
        const isOpen = heading.getAttribute('aria-expanded') === 'true';
        heading.setAttribute('aria-expanded', String(!isOpen));
        list.hidden = isOpen;
      });
      items.forEach(([name,price]) => {
        const item = document.createElement('article'); item.className = 'menu-item';
        const mark = document.createElement('span'); mark.className = 'item-mark'; const mini = document.createElement('img'); mini.src = logo; mini.alt = ''; mark.appendChild(mini);
        const info = document.createElement('div'); info.className = 'item-info'; const n = document.createElement('span'); n.className = 'item-name'; n.textContent = name; info.appendChild(n);
        const p = document.createElement('span'); p.className = 'item-price'; p.textContent = price === 'HMT' ? 'Tanya harga' : formatPrice(price); 
        const order = document.createElement('a'); order.className = 'item-order'; order.textContent = 'Pesan ↗'; order.href = waHref(name); order.target = '_blank'; order.rel = 'noopener';
        const priceWrap = document.createElement('div'); priceWrap.append(p,order); item.append(mark,info,priceWrap); list.appendChild(item);
      });
      section.appendChild(list); return section;
    }).filter(Boolean);
    root.replaceChildren(...sections);
    setupScrollReveal(root.querySelectorAll('.menu-category'));
    if (!sections.length){ const empty = document.createElement('div'); empty.className = 'empty-state'; empty.textContent = 'Menu tidak ditemukan. Coba kata kunci lain.'; root.appendChild(empty); }
  }
  renderFilters(); renderMenu(); search.addEventListener('input', renderMenu);
  document.querySelectorAll('.wa-link').forEach(link => {
    link.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Halo Kedai Aceh Al Muna, saya ingin bertanya tentang menu.')}`;
    link.target = '_blank'; link.rel = 'noopener';
  });
  const toggle = document.querySelector('.nav-toggle'), nav = document.querySelector('.nav-links');
  toggle.addEventListener('click', () => { const open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded','false'); }));
  document.getElementById('year').textContent = new Date().getFullYear();

  // Sembunyikan tombol WhatsApp melayang saat footer terlihat agar tidak menutupi copyright.
  const floatingWhatsApp = document.querySelector('.floating-wa');
  const footer = document.querySelector('.site-footer');
  if (floatingWhatsApp && footer && 'IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(entries => {
      const footerIsVisible = entries.some(entry => entry.isIntersecting);
      floatingWhatsApp.classList.toggle('is-hidden-near-footer', footerIsVisible);
    }, { threshold: 0.02 });
    footerObserver.observe(footer);
  }

  // Bagian utama dan kartu testimoni ikut muncul dengan efek kedalaman saat digulir.
  setupScrollReveal(document.querySelectorAll(
    '.intro-inner, .section-heading, .menu-tools, .about-art, .about-copy, .visit-card, .testimoni-heading, .testimoni-list img, .footer-main'
  ));
})();
