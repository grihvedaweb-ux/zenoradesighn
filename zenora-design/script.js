const whatsappNumber = "919054277139";
const defaultMessage = "Hello Zenora Design, I would like a free consultation.";
const defaultWhatsAppUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(defaultMessage)}`;

const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navLinks = document.querySelector("[data-nav-links]");
const contactForm = document.querySelector("[data-contact-form]");
const filterButtons = document.querySelectorAll("[data-filter]");
const projectCards = document.querySelectorAll("[data-category]");
const projectGallery = document.querySelector("[data-project-gallery]");
const galleryDots = document.querySelector("[data-gallery-dots]");
const preloader = document.querySelector("[data-preloader]");
const spotlight = document.querySelector("[data-spotlight]");
const projectLightbox = document.querySelector("[data-project-lightbox]");
const lightboxImage = document.querySelector("[data-lightbox-image]");
const lightboxTitle = document.querySelector("[data-lightbox-title]");
const lightboxCategory = document.querySelector("[data-lightbox-category]");
const lightboxClose = document.querySelector("[data-lightbox-close]");
const lightboxPrev = document.querySelector("[data-lightbox-prev]");
const lightboxNext = document.querySelector("[data-lightbox-next]");
const lightboxWhatsapp = document.querySelector("[data-lightbox-whatsapp]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let activeProjectIndex = 0;
let lightboxIndex = 0;
let galleryTimer = null;
const buildWhatsAppUrl = (message = defaultMessage) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

// Keep WhatsApp links consistent if a CTA is added without a custom message.
document.querySelectorAll(".whatsapp-link").forEach((link) => {
  const message = link.dataset.whatsappMessage;

  if (message) {
    link.setAttribute("href", buildWhatsAppUrl(message));
  }

  if (!link.getAttribute("href") || link.getAttribute("href") === "#") {
    link.setAttribute("href", defaultWhatsAppUrl);
  }

  link.addEventListener("click", () => {
    const clickMessage = link.dataset.whatsappMessage;

    if (clickMessage) {
      link.setAttribute("href", buildWhatsAppUrl(clickMessage));
    }

    closeNav();
  });
});

// Sticky navigation state.
const syncHeader = () => {
  const hasScrolled = window.scrollY > 24;
  header?.classList.toggle("scrolled", hasScrolled);
};

syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

navToggle?.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  navLinks?.classList.toggle("active", !isOpen);
  header?.classList.toggle("nav-active", !isOpen);
  document.body.classList.toggle("nav-open", !isOpen);
});

const closeNav = () => {
  navToggle?.setAttribute("aria-expanded", "false");
  navLinks?.classList.remove("active");
  header?.classList.remove("nav-active");
  document.body.classList.remove("nav-open");
};

// Lenis smooth scrolling with a native fallback.
let lenis = null;

if (window.Lenis) {
  lenis = new Lenis({
    duration: 1.12,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true
  });

  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };

  requestAnimationFrame(raf);
}

document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (event) => {
    if (anchor.classList.contains("whatsapp-link") || anchor.target === "_blank") {
      return;
    }

    const targetId = anchor.getAttribute("href");
    const target = targetId && targetId.length > 1 ? document.querySelector(targetId) : null;

    if (!target) {
      return;
    }

    event.preventDefault();
    closeNav();

    if (lenis) {
      lenis.scrollTo(target, { offset: -72 });
    } else {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

const runPreloader = () => {
  if (!preloader) {
    return;
  }

  document.body.classList.add("is-loading");

  const finish = () => {
    preloader.setAttribute("aria-hidden", "true");
    preloader.remove();
    document.body.classList.remove("is-loading");
  };

  if (!window.gsap || reduceMotion) {
    window.setTimeout(finish, 520);
    return;
  }

  gsap
    .timeline({ defaults: { ease: "power3.out" }, onComplete: finish })
    .from(".preloader-kicker", { y: 18, opacity: 0, duration: 0.45 })
    .from(".preloader-brand span, .preloader-brand small", { y: 34, opacity: 0, stagger: 0.08, duration: 0.64 }, "-=0.2")
    .to(".preloader-line span", { scaleX: 1, duration: 0.72 }, "-=0.22")
    .to(".preloader-inner", { y: -26, opacity: 0, duration: 0.5, delay: 0.22 })
    .to(preloader, { clipPath: "inset(0 0 100% 0)", duration: 0.72 }, "-=0.28");
};

const enableSpotlight = () => {
  if (!spotlight || reduceMotion) {
    return;
  }

  const setX = window.gsap ? gsap.quickTo(document.body, "--spotlight-x", { duration: 0.45, ease: "power3.out" }) : null;
  const setY = window.gsap ? gsap.quickTo(document.body, "--spotlight-y", { duration: 0.45, ease: "power3.out" }) : null;

  window.addEventListener(
    "pointermove",
    (event) => {
      const x = `${(event.clientX / window.innerWidth) * 100}%`;
      const y = `${(event.clientY / window.innerHeight) * 100}%`;

      if (setX && setY) {
        setX(x);
        setY(y);
      } else {
        document.body.style.setProperty("--spotlight-x", x);
        document.body.style.setProperty("--spotlight-y", y);
      }
    },
    { passive: true }
  );
};

const createHeroTypingController = () => {
  const target = document.querySelector("[data-typing-target]");
  const title = target?.closest(".hero-title");

  if (!target) {
    return null;
  }

  const fullText = target.dataset.typingText || target.textContent.trim();
  let timeoutId = null;

  const clearCurrentTyping = () => {
    if (timeoutId) {
      window.clearTimeout(timeoutId);
      timeoutId = null;
    }
  };

  if (reduceMotion) {
    target.textContent = fullText;
    title?.classList.add("typing-complete");
    return {
      type: () => {},
      reset: () => {}
    };
  }

  target.textContent = "";
  title?.classList.add("typing-ready");

  const type = ({ delay = 120 } = {}) => {
    clearCurrentTyping();
    let index = 0;
    target.textContent = "";
    title?.classList.remove("typing-complete");
    title?.classList.add("typing-ready");

    const typeNext = () => {
      index += 1;
      target.textContent = fullText.slice(0, index);

      if (index < fullText.length) {
        const typedChar = fullText[index - 1];
        const delay = typedChar === " " ? 18 : index % 12 === 0 ? 90 : 34;
        timeoutId = window.setTimeout(typeNext, delay);
      } else {
        timeoutId = null;
        title?.classList.add("typing-complete");
      }
    };

    timeoutId = window.setTimeout(typeNext, delay);
  };

  const reset = () => {
    clearCurrentTyping();
    target.textContent = "";
    title?.classList.remove("typing-complete");
  };

  return { type, reset };
};

const heroTyping = createHeroTypingController();
const startHeroTyping = () => heroTyping?.type({ delay: 140 });

const enableHeroTypingReplay = () => {
  const hero = document.querySelector(".hero");

  if (!hero || !heroTyping || reduceMotion) {
    return;
  }

  let hasLeftHero = false;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        if (hasLeftHero) {
          heroTyping.type({ delay: 140 });

          if (window.gsap) {
            gsap.fromTo(
              ".hero-media",
              { scale: 0, rotate: -18, opacity: 0 },
              { scale: 1.08, rotate: 0, opacity: 1, duration: 0.82, ease: "power3.out", overwrite: true }
            );

            gsap.fromTo(
              ".hero-content",
              { y: 36, scale: 0.94, opacity: 0 },
              { y: 0, scale: 1, opacity: 1, duration: 0.9, ease: "power3.out", overwrite: true }
            );
          }

          hasLeftHero = false;
        }
      } else {
        hasLeftHero = true;
        heroTyping.reset();

        if (window.gsap) {
          gsap.set(".hero-media", { scale: 0, rotate: -18, opacity: 0 });
        }
      }
    },
    { threshold: 0.36 }
  );

  observer.observe(hero);
};

const enableHeroReactiveMotion = () => {
  const hero = document.querySelector(".hero");
  const heroMedia = document.querySelector(".hero-media");
  const heroContent = document.querySelector(".hero-content");

  if (!window.gsap || reduceMotion || !hero || !heroMedia || !heroContent) {
    return;
  }

  const mediaX = gsap.quickTo(heroMedia, "x", { duration: 0.9, ease: "power3.out" });
  const mediaY = gsap.quickTo(heroMedia, "y", { duration: 0.9, ease: "power3.out" });
  const contentX = gsap.quickTo(heroContent, "x", { duration: 0.7, ease: "power3.out" });
  const contentY = gsap.quickTo(heroContent, "y", { duration: 0.7, ease: "power3.out" });

  hero.addEventListener("mousemove", (event) => {
    const bounds = hero.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    mediaX(x * -18);
    mediaY(y * -12);
    contentX(x * 10);
    contentY(y * 6);
  });

  hero.addEventListener("mouseleave", () => {
    mediaX(0);
    mediaY(0);
    contentX(0);
    contentY(0);
  });
};

const getVisibleProjectCards = () => [...projectCards].filter((card) => !card.hidden);

const getProjectDetails = (card) => {
  const image = card.querySelector("img");
  const title = card.querySelector(".project-overlay h3")?.textContent.trim() || "Zenora Project";
  const category = card.querySelector(".project-overlay span")?.textContent.trim() || "Project";

  return {
    imageSrc: image?.currentSrc || image?.src || "",
    imageAlt: image?.alt || title,
    title,
    category
  };
};

const updateLightbox = () => {
  const visibleCards = getVisibleProjectCards();
  const card = visibleCards[lightboxIndex];

  if (!card || !lightboxImage || !lightboxTitle || !lightboxCategory) {
    return;
  }

  const details = getProjectDetails(card);
  lightboxImage.src = details.imageSrc;
  lightboxImage.alt = details.imageAlt;
  lightboxTitle.textContent = details.title;
  lightboxCategory.textContent = details.category;

  if (lightboxWhatsapp) {
    const message = `Hello Zenora Design, I want to discuss a ${details.category} project like ${details.title}.`;
    lightboxWhatsapp.dataset.whatsappMessage = message;
    lightboxWhatsapp.href = buildWhatsAppUrl(message);
  }

  if (window.gsap && !reduceMotion) {
    gsap.fromTo(".lightbox-image-wrap img", { scale: 1.12, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.72, ease: "power3.out" });
    gsap.fromTo(".lightbox-copy > *", { y: 18, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.06, duration: 0.5, ease: "power3.out" });
  }
};

const openProjectLightbox = (index = activeProjectIndex) => {
  const visibleCards = getVisibleProjectCards();

  if (!projectLightbox || !visibleCards.length) {
    return;
  }

  lightboxIndex = Math.max(0, Math.min(index, visibleCards.length - 1));
  updateLightbox();
  stopProjectAutoplay();
  projectLightbox.classList.add("active");
  projectLightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");

  if (window.gsap && !reduceMotion) {
    gsap.fromTo(projectLightbox, { opacity: 0 }, { opacity: 1, duration: 0.28, ease: "power2.out" });
    gsap.fromTo(".lightbox-panel", { scale: 0.9, y: 28 }, { scale: 1, y: 0, duration: 0.62, ease: "power3.out" });
  }

  lightboxClose?.focus();
};

const closeProjectLightbox = () => {
  if (!projectLightbox) {
    return;
  }

  const finish = () => {
    projectLightbox.classList.remove("active");
    projectLightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    restartProjectAutoplay();
  };

  if (window.gsap && !reduceMotion) {
    gsap.to(projectLightbox, { opacity: 0, duration: 0.22, ease: "power2.out", onComplete: finish });
  } else {
    finish();
  }
};

const moveLightbox = (direction) => {
  const visibleCards = getVisibleProjectCards();

  if (!visibleCards.length) {
    return;
  }

  lightboxIndex = (lightboxIndex + direction + visibleCards.length) % visibleCards.length;
  activeProjectIndex = lightboxIndex;
  layoutProjectGallery();
  updateLightbox();
};

const renderGalleryDots = (visibleCards) => {
  if (!galleryDots) {
    return;
  }

  galleryDots.replaceChildren();

  visibleCards.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = `gallery-dot${index === activeProjectIndex ? " active" : ""}`;
    dot.setAttribute("aria-label", `Show project ${index + 1}`);
    dot.addEventListener("click", () => {
      activeProjectIndex = index;
      layoutProjectGallery();
      restartProjectAutoplay();
    });
    galleryDots.appendChild(dot);
  });
};

const layoutProjectGallery = () => {
  const visibleCards = getVisibleProjectCards();

  if (!visibleCards.length) {
    return;
  }

  activeProjectIndex = Math.max(0, Math.min(activeProjectIndex, visibleCards.length - 1));

  projectCards.forEach((card) => {
    card.classList.remove("is-active", "is-prev", "is-next", "is-far-prev", "is-far-next", "is-gallery-hidden");
  });

  visibleCards.forEach((card, index) => {
    const total = visibleCards.length;
    let offset = index - activeProjectIndex;

    if (offset > total / 2) {
      offset -= total;
    }

    if (offset < total / -2) {
      offset += total;
    }

    if (offset === 0) {
      card.classList.add("is-active");
    } else if (offset === -1) {
      card.classList.add("is-prev");
    } else if (offset === 1) {
      card.classList.add("is-next");
    } else if (offset < -1) {
      card.classList.add("is-far-prev");
    } else if (offset > 1) {
      card.classList.add("is-far-next");
    } else {
      card.classList.add("is-gallery-hidden");
    }
  });

  renderGalleryDots(visibleCards);
};

const showNextProject = () => {
  const visibleCards = getVisibleProjectCards();

  if (visibleCards.length < 2) {
    return;
  }

  activeProjectIndex = (activeProjectIndex + 1) % visibleCards.length;
  layoutProjectGallery();
};

const stopProjectAutoplay = () => {
  if (galleryTimer) {
    window.clearInterval(galleryTimer);
    galleryTimer = null;
  }
};

const startProjectAutoplay = () => {
  stopProjectAutoplay();
  galleryTimer = window.setInterval(showNextProject, 3200);
};

const restartProjectAutoplay = () => {
  if (reduceMotion) {
    return;
  }

  startProjectAutoplay();
};

projectCards.forEach((card) => {
  card.addEventListener("click", () => {
    const visibleCards = getVisibleProjectCards();
    const cardIndex = visibleCards.indexOf(card);

    if (cardIndex >= 0) {
      if (cardIndex === activeProjectIndex && card.classList.contains("is-active")) {
        openProjectLightbox(cardIndex);
        return;
      }

      activeProjectIndex = cardIndex;
      layoutProjectGallery();
      restartProjectAutoplay();
    }
  });
});

lightboxClose?.addEventListener("click", closeProjectLightbox);
lightboxPrev?.addEventListener("click", () => moveLightbox(-1));
lightboxNext?.addEventListener("click", () => moveLightbox(1));
projectLightbox?.addEventListener("click", (event) => {
  if (event.target === projectLightbox) {
    closeProjectLightbox();
  }
});

window.addEventListener("keydown", (event) => {
  if (!projectLightbox?.classList.contains("active")) {
    return;
  }

  if (event.key === "Escape") {
    closeProjectLightbox();
  }

  if (event.key === "ArrowLeft") {
    moveLightbox(-1);
  }

  if (event.key === "ArrowRight") {
    moveLightbox(1);
  }
});

projectGallery?.addEventListener("mouseenter", stopProjectAutoplay);
projectGallery?.addEventListener("mouseleave", restartProjectAutoplay);

layoutProjectGallery();

if (!reduceMotion) {
  startProjectAutoplay();
}

const setupRepeatZoomReveals = () => {
  if (!window.gsap || reduceMotion) {
    return;
  }

  const zoomTargets = document.querySelectorAll(".service-image");

  gsap.set(zoomTargets, {
    scale: 0,
    opacity: 0,
    transformOrigin: "center center"
  });

  const imageObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          gsap.to(entry.target, {
            scale: 1,
            opacity: 1,
            duration: 0.78,
            ease: "back.out(1.45)",
            overwrite: true
          });
        } else {
          gsap.set(entry.target, { scale: 0, opacity: 0 });
        }
      });
    },
    { threshold: 0.28 }
  );

  zoomTargets.forEach((target) => imageObserver.observe(target));

  if (projectGallery) {
    gsap.set(projectCards, { "--entry-scale": 0 });

    const galleryObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          gsap.fromTo(
            getVisibleProjectCards(),
            { "--entry-scale": 0 },
            {
              "--entry-scale": 1,
              duration: 0.76,
              stagger: 0.08,
              ease: "back.out(1.4)",
              overwrite: true
            }
          );
        } else {
          gsap.set(projectCards, { "--entry-scale": 0 });
        }
      },
      { threshold: 0.32 }
    );

    galleryObserver.observe(projectGallery);
  }
};

const animateStat = (element) => {
  const target = Number(element.dataset.countTo || 0);
  const suffix = element.dataset.countSuffix || "";
  const start = performance.now();
  const duration = 1250;

  const tick = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = `${Math.round(target * eased)}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
};

const setupStatsCounter = () => {
  const statNumbers = document.querySelectorAll("[data-count-to]");
  const stats = document.querySelector("[data-stats]");

  if (!stats || !statNumbers.length) {
    return;
  }

  if (reduceMotion) {
    statNumbers.forEach((item) => {
      item.textContent = `${item.dataset.countTo}${item.dataset.countSuffix || ""}`;
    });
    return;
  }

  let hasAnimated = false;
  const statsObserver = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !hasAnimated) {
        hasAnimated = true;
        statNumbers.forEach(animateStat);
      }

      if (!entry.isIntersecting) {
        hasAnimated = false;
        statNumbers.forEach((item) => {
          item.textContent = "0";
        });
      }
    },
    { threshold: 0.45 }
  );

  statsObserver.observe(stats);
};

runPreloader();
enableSpotlight();

// Premium load and hover animations.
if (window.gsap) {
  gsap.set(".hero-media", { opacity: 1, transformOrigin: "center center" });

  const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
  heroTimeline
    .fromTo(".hero-media", { scale: 0, rotate: -18, opacity: 0 }, { scale: 1.08, rotate: 0, opacity: 1, duration: 0.82 })
    .from(".hero-kicker", { y: 22, opacity: 0, duration: 0.58 }, "-=0.42")
    .from(".hero-title", { y: 42, opacity: 0, duration: 0.72 }, "-=0.36")
    .add(startHeroTyping, "-=0.18")
    .from(".hero-copy", { y: 24, opacity: 0, duration: 0.7 }, "-=0.42")
    .from(".hero-actions .btn", { y: 18, opacity: 0, stagger: 0.1, duration: 0.55 }, "-=0.35");

  gsap.fromTo(
    ".floating-whatsapp",
    { y: 0 },
    { y: -8, duration: 1.7, repeat: -1, yoyo: true, ease: "sine.inOut" }
  );

  enableHeroReactiveMotion();
} else {
  startHeroTyping();
}

enableHeroTypingReplay();
setupRepeatZoomReveals();
setupStatsCounter();

if (window.AOS) {
  AOS.init({
    duration: 800,
    easing: "ease-out-cubic",
    once: false,
    mirror: true,
    offset: 90
  });
}

// Portfolio category filters.
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    activeProjectIndex = 0;

    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    projectCards.forEach((card) => {
      const shouldShow = filter === "all" || card.dataset.category === filter;
      card.hidden = !shouldShow;
    });

    layoutProjectGallery();

    if (window.gsap && !reduceMotion) {
      gsap.fromTo(
        getVisibleProjectCards(),
        { "--entry-scale": 0 },
        {
          "--entry-scale": 1,
          duration: 0.62,
          stagger: 0.07,
          ease: "back.out(1.4)",
          overwrite: true
        }
      );
    }

    restartProjectAutoplay();
  });
});

// Send contact form details directly to WhatsApp.
contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const message = String(formData.get("message") || "").trim();

  const whatsappText = [
    "Hello Zenora Design, I would like a free consultation.",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Message: ${message}`
  ].join("\n");

  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText)}`, "_blank", "noopener");
  contactForm.reset();
});
