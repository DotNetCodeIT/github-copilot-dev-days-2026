(function () {
  'use strict';

  /* ============================================
     State
     ============================================ */
  let config = {};
  let manifest = {};
  let currentPhotos = [];
  let lightboxIndex = 0;
  let touchStartX = 0;

  /* ============================================
     Init
     ============================================ */
  document.addEventListener('DOMContentLoaded', async () => {
    await loadData();
    renderHero();
    renderPhotos();
    renderSlides();
    updateCounts();
    setupNavigation();
    setupLightbox();
    setupRevealAnimations();
  });

  async function loadData() {
    try {
      const [configRes, manifestRes] = await Promise.all([
        fetch('config.json'),
        fetch('manifest.json')
      ]);
      if (configRes.ok) config = await configRes.json();
      if (manifestRes.ok) manifest = await manifestRes.json();
    } catch (e) {
      console.warn('Errore nel caricamento dei dati:', e);
    }
  }

  /* ============================================
     Hero
     ============================================ */
  function renderHero() {
    const title = document.getElementById('event-title');
    const date = document.getElementById('event-date');
    const desc = document.getElementById('event-description');
    const footer = document.getElementById('footer-text');

    if (config.title) {
      title.textContent = config.title;
      document.title = config.title;
    }
    if (config.date) date.textContent = `📅 ${config.date}`;
    if (config.description) desc.textContent = config.description;
    if (config.title) {
      footer.textContent = `${config.title} — ${config.date || ''}`;
    }

    if (config.heroImage) {
      const heroBg = document.getElementById('hero-bg');
      heroBg.style.backgroundImage = `url('${encodeURI(config.heroImage)}')`;
      heroBg.classList.add('has-image');
    }
  }

  function updateCounts() {
    const photoCount = (manifest.photos || []).length;
    const slideCount = (manifest.slides || []).length;

    // Hero stats
    const statsEl = document.getElementById('hero-stats');
    if (photoCount > 0 || slideCount > 0) {
      statsEl.style.display = '';
      document.getElementById('stat-photos').textContent = photoCount;
      document.getElementById('stat-slides').textContent = slideCount;
    }

    // Nav badges
    document.getElementById('nav-photos-badge').textContent = photoCount;
    document.getElementById('nav-slides-badge').textContent = slideCount;

    // Section counts
    if (photoCount > 0) {
      document.getElementById('photos-count').textContent =
        `${photoCount} foto`;
    }
    if (slideCount > 0) {
      document.getElementById('slides-count').textContent =
        `${slideCount} presentazioni`;
    }
  }

  /* ============================================
     Photos
     ============================================ */
  function renderPhotos() {
    const grid = document.getElementById('photos-grid');
    const empty = document.getElementById('photos-empty');
    const photos = manifest.photos || [];

    if (photos.length === 0) {
      empty.style.display = 'block';
      grid.style.display = 'none';
      return;
    }

    currentPhotos = photos;
    grid.innerHTML = '';

    photos.forEach((photo, index) => {
      const card = document.createElement('div');
      card.className = 'photo-card';
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.setAttribute('aria-label',
        `Apri foto ${photo.caption || index + 1}`);
      card.style.animationDelay = `${Math.min(index * 0.05, 1)}s`;

      // Full-res image
      const imgFull = document.createElement('img');
      imgFull.className = 'photo-full';
      imgFull.alt = photo.caption || `Foto ${index + 1}`;
      imgFull.loading = 'lazy';

      // Use thumbnail for grid, load full on lightbox
      if (photo.thumbnail) {
        imgFull.src = photo.thumbnail;
        imgFull.dataset.full = photo.src;
      } else {
        imgFull.src = photo.src;
      }

      imgFull.addEventListener('load', () => imgFull.classList.add('loaded'));
      card.appendChild(imgFull);

      // Overlay with caption
      const overlay = document.createElement('div');
      overlay.className = 'photo-overlay';
      if (photo.caption) {
        const caption = document.createElement('span');
        caption.className = 'photo-caption';
        caption.textContent = photo.caption;
        overlay.appendChild(caption);
      }
      card.appendChild(overlay);

      card.addEventListener('click', () => openLightbox(index));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(index);
        }
      });

      grid.appendChild(card);
    });
  }

  /* ============================================
     Slides
     ============================================ */
  function renderSlides() {
    const grid = document.getElementById('slides-grid');
    const empty = document.getElementById('slides-empty');
    const slides = manifest.slides || [];

    if (slides.length === 0) {
      empty.style.display = 'block';
      grid.style.display = 'none';
      return;
    }

    grid.innerHTML = '';

    slides.forEach((slide, index) => {
      const card = document.createElement('div');
      card.className = 'slide-card';
      card.style.animationDelay = `${Math.min(index * 0.08, 1)}s`;

      const isPdf = slide.src.toLowerCase().endsWith('.pdf');
      const isImage = /\.(jpe?g|png|gif|webp|svg)$/i.test(slide.src);
      const ext = slide.src.split('.').pop().toUpperCase();

      // Preview
      if (slide.thumbnail || isImage) {
        const preview = document.createElement('div');
        preview.className = 'slide-preview';
        const img = document.createElement('img');
        img.src = slide.thumbnail || slide.src;
        img.alt = slide.title || 'Slide';
        img.loading = 'lazy';
        preview.appendChild(img);

        // Format badge
        const badge = document.createElement('span');
        badge.className = 'slide-format-badge';
        badge.textContent = ext;
        preview.appendChild(badge);

        card.appendChild(preview);
      } else {
        const icon = document.createElement('div');
        icon.className = 'slide-icon';
        icon.innerHTML = isPdf ? '📄' : '📊';
        const label = document.createElement('span');
        label.className = 'slide-icon-label';
        label.textContent = ext;
        icon.appendChild(label);
        card.appendChild(icon);
      }

      // Info
      const info = document.createElement('div');
      info.className = 'slide-info';

      const title = document.createElement('h3');
      title.className = 'slide-title';
      title.textContent = slide.title || getFileName(slide.src);
      info.appendChild(title);

      if (slide.speaker) {
        const meta = document.createElement('p');
        meta.className = 'slide-meta';
        meta.textContent = `🎤 ${slide.speaker}`;
        info.appendChild(meta);
      }

      // Actions
      const actions = document.createElement('div');
      actions.className = 'slide-actions';

      if (isPdf) {
        const viewBtn = document.createElement('a');
        viewBtn.className = 'btn btn-primary';
        viewBtn.href = slide.src;
        viewBtn.target = '_blank';
        viewBtn.rel = 'noopener noreferrer';
        viewBtn.textContent = '👁 Visualizza';
        actions.appendChild(viewBtn);
      }

      const dlBtn = document.createElement('a');
      dlBtn.className = 'btn btn-secondary';
      dlBtn.href = slide.src;
      dlBtn.download = '';
      dlBtn.textContent = '⬇ Scarica';
      actions.appendChild(dlBtn);

      info.appendChild(actions);
      card.appendChild(info);
      grid.appendChild(card);
    });
  }

  /* ============================================
     Navigation
     ============================================ */
  function setupNavigation() {
    const links = document.querySelectorAll('.nav-link');
    const photosSection = document.getElementById('photos-section');
    const slidesSection = document.getElementById('slides-section');

    links.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.dataset.section;

        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        if (section === 'photos') {
          photosSection.style.display = '';
          slidesSection.style.display = 'none';
        } else {
          photosSection.style.display = 'none';
          slidesSection.style.display = '';
        }

        window.scrollTo({ top: photosSection.offsetTop - 60, behavior: 'smooth' });
      });
    });
  }

  /* ============================================
     Lightbox
     ============================================ */
  function setupLightbox() {
    const lightbox = document.getElementById('lightbox');
    const closeBtn = lightbox.querySelector('.lightbox-close');
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');

    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', () => navigateLightbox(-1));
    nextBtn.addEventListener('click', () => navigateLightbox(1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
        closeLightbox();
      }
    });

    // Touch swipe support
    lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    lightbox.addEventListener('touchend', (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 60) {
        navigateLightbox(diff > 0 ? -1 : 1);
      }
    }, { passive: true });

    document.addEventListener('keydown', (e) => {
      if (lightbox.style.display === 'none') return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
      if (e.key === 'ArrowRight') navigateLightbox(1);
    });
  }

  function openLightbox(index) {
    lightboxIndex = index;
    updateLightbox();
    document.getElementById('lightbox').style.display = 'flex';
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    document.getElementById('lightbox').style.display = 'none';
    document.body.style.overflow = '';
  }

  function navigateLightbox(direction) {
    lightboxIndex =
      (lightboxIndex + direction + currentPhotos.length) % currentPhotos.length;
    updateLightbox();
  }

  function updateLightbox() {
    const photo = currentPhotos[lightboxIndex];
    if (!photo) return;
    const img = document.getElementById('lightbox-img');
    // Always show full resolution in lightbox
    img.src = photo.src;
    img.alt = photo.caption || `Foto ${lightboxIndex + 1}`;
    document.getElementById('lightbox-caption').textContent =
      photo.caption || '';
    document.getElementById('lightbox-counter').textContent =
      `${lightboxIndex + 1} / ${currentPhotos.length}`;
  }

  /* ============================================
     Scroll Reveal
     ============================================ */
  function setupRevealAnimations() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.section-header').forEach(el => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  /* ============================================
     Utility
     ============================================ */
  function getFileName(path) {
    return decodeURIComponent(path.split('/').pop().replace(/\.[^.]+$/, ''))
      .replace(/[-_]/g, ' ');
  }
})();
