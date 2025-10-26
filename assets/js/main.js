document.addEventListener('DOMContentLoaded', () => {
  const header = document.getElementById('siteHeader');
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileNav = document.getElementById('mobileNav');
  const backToTop = document.getElementById('backToTop');
  const scrollIndicator = document.getElementById('scrollIndicator');
  const heroParallax = document.querySelector('.hero-parallax');
  const preloader = document.getElementById('preloader');
  const yearEl = document.getElementById('year');
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxClose = document.getElementById('lightboxClose');
  const galleryButtons = document.querySelectorAll('.gallery-card');
  const navLinks = document.querySelectorAll('a[href^="#"]');
  const contactForm = document.getElementById('contactForm');
  const sliderTrack = document.querySelector('.slider-track');
  const slides = Array.from(document.querySelectorAll('.testimonial-card'));
  const dots = Array.from(document.querySelectorAll('.slider-dot'));
  const prevBtn = document.querySelector('.slider-control.prev');
  const nextBtn = document.querySelector('.slider-control.next');

  let sliderIndex = 0;
  let sliderInterval = null;

  const syncBodyScrollLock = () => {
    const navOpen = mobileNav && mobileNav.classList.contains('active');
    const lightboxOpen = lightbox && lightbox.classList.contains('show');
    document.body.style.overflow = navOpen || lightboxOpen ? 'hidden' : '';
  };

  const setYear = () => {
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  };

  const hidePreloader = () => {
    if (!preloader) return;
    preloader.style.opacity = '0';
    preloader.style.pointerEvents = 'none';
    setTimeout(() => {
      preloader.style.display = 'none';
    }, 600);
  };

  window.addEventListener('load', () => {
    hidePreloader();
  });

  const toggleMobileNav = () => {
    if (!mobileNav || !mobileToggle) return;
    const isOpen = mobileNav.classList.toggle('active');
    mobileToggle.setAttribute('aria-expanded', String(isOpen));
    mobileToggle.innerHTML = isOpen
      ? '<span class="sr-only">Close navigation</span><svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 6l12 12M6 18 18 6" /></svg>'
      : '<span class="sr-only">Open navigation</span><svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>';

    syncBodyScrollLock();
  };

  if (mobileToggle && mobileNav) {
    mobileToggle.addEventListener('click', toggleMobileNav);

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (mobileNav.classList.contains('active')) {
          toggleMobileNav();
        }
      });
    });
  }

  const updateHeader = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (scrollY > 40) {
      if (header) header.classList.add('is-solid');
      if (backToTop) backToTop.classList.add('show');
    } else {
      if (header) header.classList.remove('is-solid');
      if (backToTop) backToTop.classList.remove('show');
    }

    if (heroParallax) {
      const offset = scrollY * 0.2;
      heroParallax.style.transform = `translate3d(0, ${offset}px, 0)`;
    }
  };

  window.addEventListener('scroll', updateHeader);
  updateHeader();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (scrollIndicator) {
    scrollIndicator.addEventListener('click', () => {
      const aboutSection = document.getElementById('about');
      if (aboutSection) {
        aboutSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (!targetId || targetId === '#' || targetId.startsWith('http')) return;
      const target = document.querySelector(targetId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const delay = parseInt(entry.target.getAttribute('data-delay') || '0', 10);
          setTimeout(() => entry.target.classList.add('is-visible'), delay);
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.2
    }
  );

  document.querySelectorAll('[data-animate]').forEach((element) => observer.observe(element));

  const openLightbox = (src) => {
    if (!lightbox || !lightboxImage) return;
    lightboxImage.src = src;
    lightbox.classList.add('show');
    syncBodyScrollLock();
  };

  const closeLightbox = () => {
    if (!lightbox || !lightboxImage) return;
    lightbox.classList.remove('show');
    lightboxImage.src = '';
    syncBodyScrollLock();
  };

  if (galleryButtons.length && lightbox) {
    galleryButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const largeSrc = button.getAttribute('data-image');
        if (largeSrc) {
          openLightbox(largeSrc);
        }
      });
    });

    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox || event.target === lightboxImage) {
        closeLightbox();
      }
    });

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && lightbox.classList.contains('show')) {
        closeLightbox();
      }
    });
  }

  const updateSlider = () => {
    if (!sliderTrack || !slides.length) return;
    const slideWidth = slides[0].getBoundingClientRect().width;
    const computedStyle = window.getComputedStyle(sliderTrack);
    const gapValue = parseFloat(computedStyle.columnGap || computedStyle.gap || '0');
    const offset = sliderIndex * (slideWidth + gapValue);
    sliderTrack.style.transform = `translateX(-${offset}px)`;

    slides.forEach((slide, index) => {
      const isActive = index === sliderIndex;
      slide.classList.toggle('active', isActive);
      slide.setAttribute('aria-hidden', String(!isActive));
    });

    dots.forEach((dot, index) => {
      const isActive = index === sliderIndex;
      dot.classList.toggle('active', isActive);
      dot.setAttribute('aria-selected', String(isActive));
    });
  };

  const moveSlider = (direction) => {
    sliderIndex += direction;
    if (sliderIndex < 0) sliderIndex = slides.length - 1;
    if (sliderIndex >= slides.length) sliderIndex = 0;
    updateSlider();
  };

  const startSliderAutoplay = () => {
    if (sliderInterval) clearInterval(sliderInterval);
    sliderInterval = setInterval(() => moveSlider(1), 6000);
  };

  if (slides.length > 0) {
    updateSlider();
    startSliderAutoplay();

    if (prevBtn && nextBtn) {
      prevBtn.addEventListener('click', () => {
        moveSlider(-1);
        startSliderAutoplay();
      });
      nextBtn.addEventListener('click', () => {
        moveSlider(1);
        startSliderAutoplay();
      });
    }

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        sliderIndex = index;
        updateSlider();
        startSliderAutoplay();
      });
    });

    window.addEventListener('resize', () => {
      requestAnimationFrame(updateSlider);
    });
  }

  const validateContactForm = () => {
    if (!contactForm) return;
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      let isValid = true;

      const nameField = contactForm.elements.namedItem('name');
      const emailField = contactForm.elements.namedItem('email');
      const phoneField = contactForm.elements.namedItem('phone');
      const interestField = contactForm.elements.namedItem('interest');
      const messageField = contactForm.elements.namedItem('message');

      const toggleFieldValidity = (field, valid) => {
        const parent = field.closest('.form-group');
        if (!parent) return;
        parent.classList.toggle('invalid', !valid);
      };

      const nameValid = nameField.value.trim().length > 1;
      toggleFieldValidity(nameField, nameValid);
      isValid = isValid && nameValid;

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      const emailValid = emailPattern.test(emailField.value.trim());
      toggleFieldValidity(emailField, emailValid);
      isValid = isValid && emailValid;

      const digits = phoneField.value.replace(/\D/g, '');
      const phoneValid = digits.length >= 10;
      toggleFieldValidity(phoneField, phoneValid);
      isValid = isValid && phoneValid;

      const interestValid = Boolean(interestField.value);
      toggleFieldValidity(interestField, interestValid);
      isValid = isValid && interestValid;

      const messageValid = messageField.value.trim().length > 5;
      toggleFieldValidity(messageField, messageValid);
      isValid = isValid && messageValid;

      if (isValid) {
        contactForm.reset();
        contactForm.querySelectorAll('.form-group').forEach((group) => group.classList.remove('invalid'));
        const existingNotice = contactForm.querySelector('.form-success');
        if (existingNotice) existingNotice.remove();

        const successBanner = document.createElement('div');
        successBanner.className = 'form-success';
        successBanner.setAttribute('role', 'status');
        successBanner.textContent = 'Thank you! Our team will reach out shortly.';
        contactForm.appendChild(successBanner);

        setTimeout(() => {
          successBanner.classList.add('fade-out');
          setTimeout(() => successBanner.remove(), 500);
        }, 4000);
      }
    });
  };

  validateContactForm();
  setYear();
});
