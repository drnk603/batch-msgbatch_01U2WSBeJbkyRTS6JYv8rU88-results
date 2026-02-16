(function() {
  'use strict';

  if (typeof window.__app === 'undefined') {
    window.__app = {};
  }

  var app = window.__app;

  function debounce(func, wait) {
    var timeout;
    return function() {
      var context = this;
      var args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function() {
        func.apply(context, args);
      }, wait);
    };
  }

  function throttle(func, limit) {
    var inThrottle;
    return function() {
      var context = this;
      var args = arguments;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(function() {
          inThrottle = false;
        }, limit);
      }
    };
  }

  function initBurgerMenu() {
    if (app.burgerInit) return;
    app.burgerInit = true;

    var toggle = document.querySelector('.navbar-toggler');
    var collapse = document.querySelector('.navbar-collapse');
    var navLinks = document.querySelectorAll('.nav-link');
    var body = document.body;

    if (!toggle || !collapse) return;

    var isOpen = false;

    function closeMenu() {
      if (!isOpen) return;
      isOpen = false;
      collapse.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    }

    function openMenu() {
      if (isOpen) return;
      isOpen = true;
      collapse.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    }

    function toggleMenu() {
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      toggleMenu();
    });

    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function() {
        if (window.innerWidth < 768) {
          closeMenu();
        }
      });
    }

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && isOpen) {
        closeMenu();
      }
    });

    document.addEventListener('click', function(e) {
      if (isOpen && !collapse.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    window.addEventListener('resize', debounce(function() {
      if (window.innerWidth >= 768 && isOpen) {
        closeMenu();
      }
    }, 150));
  }

  function initSmoothScroll() {
    if (app.smoothScrollInit) return;
    app.smoothScrollInit = true;

    var isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';

    var anchorLinks = document.querySelectorAll('a[href^="#"]');
    for (var i = 0; i < anchorLinks.length; i++) {
      var link = anchorLinks[i];
      var href = link.getAttribute('href');

      if (href === '#' || href === '#!') continue;

      if (!isHomePage && href.indexOf('/#') === -1) {
        var sectionId = href.substring(1);
        if (document.getElementById(sectionId)) {
          link.setAttribute('href', '/#' + sectionId);
        }
      }

      link.addEventListener('click', function(e) {
        var targetHref = this.getAttribute('href');
        if (targetHref === '#' || targetHref === '#!') return;

        var targetId = targetHref.replace(/^\/?#/, '');
        var targetElement = document.getElementById(targetId);

        if (targetElement && (isHomePage || targetHref.indexOf('/#') === -1)) {
          e.preventDefault();

          var header = document.querySelector('.navbar, .l-header');
          var headerHeight = header ? header.offsetHeight : 80;

          var elementPosition = targetElement.getBoundingClientRect().top + window.pageYOffset;
          var offsetPosition = elementPosition - headerHeight;

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      });
    }
  }

  function initScrollSpy() {
    if (app.scrollSpyInit) return;
    app.scrollSpyInit = true;

    var sections = document.querySelectorAll('section[id]');
    var navLinks = document.querySelectorAll('.nav-link[href^="#"]');

    if (sections.length === 0 || navLinks.length === 0) return;

    function updateActiveLink() {
      var scrollPos = window.pageYOffset + 100;

      sections.forEach(function(section) {
        var sectionTop = section.offsetTop;
        var sectionHeight = section.offsetHeight;
        var sectionId = section.getAttribute('id');

        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
          navLinks.forEach(function(link) {
            link.classList.remove('active');
            link.removeAttribute('aria-current');

            var linkHref = link.getAttribute('href');
            if (linkHref === '#' + sectionId) {
              link.classList.add('active');
              link.setAttribute('aria-current', 'page');
            }
          });
        }
      });
    }

    window.addEventListener('scroll', throttle(updateActiveLink, 100));
    updateActiveLink();
  }

  function initActiveMenu() {
    if (app.activeMenuInit) return;
    app.activeMenuInit = true;

    var currentPath = window.location.pathname;
    var navLinks = document.querySelectorAll('.nav-link');

    for (var i = 0; i < navLinks.length; i++) {
      var link = navLinks[i];
      var linkPath = link.getAttribute('href');

      if (!linkPath || linkPath.startsWith('#')) continue;

      if (linkPath === currentPath || 
          (currentPath === '/' && linkPath === '/index.html') || 
          (currentPath === '/index.html' && linkPath === '/')) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      } else {
        link.removeAttribute('aria-current');
        link.classList.remove('active');
      }
    }
  }

  function initImages() {
    if (app.imagesInit) return;
    app.imagesInit = true;

    var images = document.querySelectorAll('img');

    for (var i = 0; i < images.length; i++) {
      var img = images[i];

      if (!img.hasAttribute('loading') && 
          !img.classList.contains('c-logo__img') && 
          !img.hasAttribute('data-critical')) {
        img.setAttribute('loading', 'lazy');
      }

      if (!img.classList.contains('img-fluid')) {
        img.classList.add('img-fluid');
      }

      img.addEventListener('error', function() {
        var fallbackSvg = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%3E%3Crect fill="%23e9ecef" width="200" height="200"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%236c757d" font-family="sans-serif" font-size="16"%3EImage%3C/text%3E%3C/svg%3E';
        this.src = fallbackSvg;
      });
    }
  }

  function initForms() {
    if (app.formsInit) return;
    app.formsInit = true;

    app.notify = function(message, type) {
      var container = document.getElementById('toast-container');
      if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;';
        document.body.appendChild(container);
      }

      var toast = document.createElement('div');
      toast.className = 'alert alert-' + (type || 'info') + ' alert-dismissible fade show';
      toast.setAttribute('role', 'alert');
      toast.style.cssText = 'min-width:250px;margin-bottom:10px;';
      toast.innerHTML = message + '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>';

      container.appendChild(toast);

      var closeBtn = toast.querySelector('.btn-close');
      if (closeBtn) {
        closeBtn.addEventListener('click', function() {
          toast.classList.remove('show');
          setTimeout(function() {
            if (container.contains(toast)) {
              container.removeChild(toast);
            }
          }, 150);
        });
      }

      setTimeout(function() {
        toast.classList.remove('show');
        setTimeout(function() {
          if (container.contains(toast)) {
            container.removeChild(toast);
          }
        }, 150);
      }, 5000);
    };

    function validateField(field) {
      var value = field.value.trim();
      var type = field.type;
      var name = field.name || field.id;
      var isRequired = field.hasAttribute('required');

      var errorElement = field.parentNode.querySelector('.invalid-feedback');
      if (!errorElement) {
        errorElement = document.createElement('div');
        errorElement.className = 'invalid-feedback';
        field.parentNode.appendChild(errorElement);
      }

      if (isRequired && value === '') {
        errorElement.textContent = 'Dit veld is verplicht.';
        errorElement.classList.add('is-visible');
        field.classList.add('is-invalid');
        return false;
      }

      if (type === 'email' && value !== '') {
        var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(value)) {
          errorElement.textContent = 'Voer een geldig e-mailadres in.';
          errorElement.classList.add('is-visible');
          field.classList.add('is-invalid');
          return false;
        }
      }

      if (type === 'tel' && value !== '') {
        var phonePattern = /^[\d\s\+\(\)\-]{10,20}$/;
        if (!phonePattern.test(value)) {
          errorElement.textContent = 'Voer een geldig telefoonnummer in.';
          errorElement.classList.add('is-visible');
          field.classList.add('is-invalid');
          return false;
        }
      }

      if (name === 'firstName' || name === 'lastName') {
        var namePattern = /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/;
        if (value !== '' && !namePattern.test(value)) {
          errorElement.textContent = 'Voer een geldige naam in (alleen letters).';
          errorElement.classList.add('is-visible');
          field.classList.add('is-invalid');
          return false;
        }
      }

      if (field.tagName === 'TEXTAREA' && isRequired && value.length < 10) {
        errorElement.textContent = 'Het bericht moet minimaal 10 tekens bevatten.';
        errorElement.classList.add('is-visible');
        field.classList.add('is-invalid');
        return false;
      }

      if (type === 'checkbox' && isRequired && !field.checked) {
        errorElement.textContent = 'U moet akkoord gaan met de voorwaarden.';
        errorElement.classList.add('is-visible');
        field.classList.add('is-invalid');
        return false;
      }

      errorElement.classList.remove('is-visible');
      field.classList.remove('is-invalid');
      return true;
    }

    var forms = document.querySelectorAll('form[id]');

    for (var i = 0; i < forms.length; i++) {
      var form = forms[i];

      var fields = form.querySelectorAll('input, textarea, select');
      for (var j = 0; j < fields.length; j++) {
        fields[j].addEventListener('blur', function() {
          validateField(this);
        });
      }

      form.addEventListener('submit', function(e) {
        e.preventDefault();
        e.stopPropagation();

        var formFields = this.querySelectorAll('input, textarea, select');
        var isValid = true;

        for (var k = 0; k < formFields.length; k++) {
          if (!validateField(formFields[k])) {
            isValid = false;
          }
        }

        if (!isValid) {
          app.notify('Controleer de formuliervelden en probeer het opnieuw.', 'danger');
          return;
        }

        var submitBtn = this.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          var originalText = submitBtn.textContent;
          submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Verzenden...';

          setTimeout(function() {
            window.location.href = 'thank_you.html';
          }, 800);
        }
      });
    }
  }

  function initScrollToTop() {
    if (app.scrollToTopInit) return;
    app.scrollToTopInit = true;

    var button = document.createElement('button');
    button.className = 'btn btn-primary';
    button.setAttribute('aria-label', 'Scroll naar boven');
    button.innerHTML = '↑';
    button.style.cssText = 'position:fixed;bottom:20px;right:20px;width:48px;height:48px;border-radius:50%;z-index:999;opacity:0;pointer-events:none;transition:opacity 300ms;';

    document.body.appendChild(button);

    function toggleButton() {
      if (window.pageYOffset > 300) {
        button.style.opacity = '1';
        button.style.pointerEvents = 'auto';
      } else {
        button.style.opacity = '0';
        button.style.pointerEvents = 'none';
      }
    }

    button.addEventListener('click', function() {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });

    window.addEventListener('scroll', throttle(toggleButton, 100));
    toggleButton();
  }

  function initAccordion() {
    if (app.accordionInit) return;
    app.accordionInit = true;

    var accordionButtons = document.querySelectorAll('.accordion-button');

    for (var i = 0; i < accordionButtons.length; i++) {
      accordionButtons[i].addEventListener('click', function() {
        var target = this.getAttribute('data-bs-target');
        var collapse = document.querySelector(target);

        if (!collapse) return;

        var isExpanded = this.getAttribute('aria-expanded') === 'true';

        if (isExpanded) {
          this.setAttribute('aria-expanded', 'false');
          this.classList.add('collapsed');
          collapse.classList.remove('show');
        } else {
          this.setAttribute('aria-expanded', 'true');
          this.classList.remove('collapsed');
          collapse.classList.add('show');
        }
      });
    }
  }

  function initModalTriggers() {
    if (app.modalInit) return;
    app.modalInit = true;

    var privacyLinks = document.querySelectorAll('a[href*="privacy"], a[href*="Privacy"]');

    for (var i = 0; i < privacyLinks.length; i++) {
      var link = privacyLinks[i];
      var href = link.getAttribute('href');

      if (href && (href.indexOf('privacy.html') !== -1 || href.indexOf('Privacy') !== -1)) {
        link.addEventListener('click', function(e) {
          var targetHref = this.getAttribute('href');
          if (targetHref && targetHref !== '#' && targetHref.indexOf('.html') !== -1) {
            return;
          }
        });
      }
    }
  }

  function initHeaderScroll() {
    if (app.headerScrollInit) return;
    app.headerScrollInit = true;

    var navbar = document.querySelector('.navbar');
    if (!navbar) return;

    function updateHeader() {
      if (window.pageYOffset > 50) {
        navbar.classList.add('is-scrolled');
      } else {
        navbar.classList.remove('is-scrolled');
      }
    }

    window.addEventListener('scroll', throttle(updateHeader, 100));
    updateHeader();
  }

  app.init = function() {
    initBurgerMenu();
    initSmoothScroll();
    initScrollSpy();
    initActiveMenu();
    initImages();
    initForms();
    initScrollToTop();
    initAccordion();
    initModalTriggers();
    initHeaderScroll();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', app.init);
  } else {
    app.init();
  }

})();
