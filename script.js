const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

menuButton?.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

nav?.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    nav.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
  }
});

const headerLinks = document.querySelectorAll(".site-header a[href^='#']");
const navLinks = document.querySelectorAll(".nav a[href^='#']");
const navTargets = Array.from(navLinks)
  .map((link) => {
    const hash = link.getAttribute("href");
    const section = hash === "#inicio" ? document.querySelector(".hero") : document.querySelector(hash);

    return section ? { hash, section } : null;
  })
  .filter(Boolean);
let activeNavHash = "";

function setActiveNavLink(hash) {
  if (activeNavHash === hash) return;

  activeNavHash = hash;
  navLinks.forEach((navLink) => {
    navLink.classList.toggle("is-active", navLink.getAttribute("href") === hash);
  });
}

function updateActiveNavOnScroll() {
  if (!navTargets.length) return;

  const viewportCenter = window.innerHeight / 2;
  const closestTarget = navTargets.reduce((closest, target) => {
    const rect = target.section.getBoundingClientRect();
    const sectionCenter = rect.top + rect.height / 2;
    const distance = Math.abs(sectionCenter - viewportCenter);

    return distance < closest.distance ? { hash: target.hash, distance } : closest;
  }, { hash: navTargets[0].hash, distance: Infinity });

  setActiveNavLink(closestTarget.hash);
}

function scrollSectionToCenter(hash) {
  const target = hash === "#inicio" ? document.querySelector(".hero") : document.querySelector(hash);
  if (!target) return;

  const targetRect = target.getBoundingClientRect();
  const targetTop = targetRect.top + window.scrollY;
  const centeredTop = targetTop - (window.innerHeight - targetRect.height) / 2;

  window.scrollTo({
    top: Math.max(centeredTop, 0),
    behavior: "smooth",
  });
}

headerLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const hash = link.getAttribute("href");
    if (!hash || hash === "#") return;

    event.preventDefault();
    scrollSectionToCenter(hash);
    setActiveNavLink(hash);
    history.pushState(null, "", hash);
  });
});

updateActiveNavOnScroll();
window.addEventListener("scroll", updateActiveNavOnScroll, { passive: true });
window.addEventListener("resize", updateActiveNavOnScroll);

const revealSections = Array.from(document.querySelectorAll("main > section"));
const firstRevealSection = document.querySelector("#caracteristicas");
const firstRevealIndex = revealSections.indexOf(firstRevealSection);

if (firstRevealIndex >= 0) {
  const revealSelectors = [
    ".features article",
    ".app-block > *",
    ".section-title",
    ".step-grid img",
    ".parts-desktop",
    ".parts-mobile",
    ".colors .printer-row",
    ".colors .dots",
    ".video > *",
    ".detail-grid article",
    ".faq-grid button",
    ".closing > *",
  ];

  const revealItems = revealSections
    .slice(firstRevealIndex)
    .flatMap((section) => Array.from(section.querySelectorAll(revealSelectors.join(","))));

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );

    revealItems.forEach((item, index) => {
      item.classList.add("reveal-item");
      item.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 90}ms`);
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
}

const printers = Array.from(document.querySelectorAll(".printer-option"));
const colorDots = Array.from(document.querySelectorAll(".color-dot"));

function selectPrinterColor(color) {
  printers.forEach((printer) => {
    printer.classList.toggle("is-active", printer.dataset.color === color);
  });

  colorDots.forEach((dot) => {
    dot.classList.toggle("is-active", dot.dataset.color === color);
  });
}

colorDots.forEach((dot) => {
  dot.addEventListener("click", () => {
    selectPrinterColor(dot.dataset.color);
  });
});

const carouselSlides = Array.from(document.querySelectorAll(".carousel-slide"));
const carouselDots = Array.from(document.querySelectorAll(".carousel-dot"));
let activeCarouselSlide = 0;
let carouselTimer;

function showCarouselSlide(index) {
  if (!carouselSlides.length) return;

  activeCarouselSlide = (index + carouselSlides.length) % carouselSlides.length;

  carouselSlides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === activeCarouselSlide);
  });

  carouselDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === activeCarouselSlide);
  });
}

function startCarouselTimer() {
  clearInterval(carouselTimer);
  carouselTimer = setInterval(() => {
    showCarouselSlide(activeCarouselSlide + 1);
  }, 3500);
}

carouselDots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    showCarouselSlide(index);
    startCarouselTimer();
  });
});

startCarouselTimer();

const faqButtons = Array.from(document.querySelectorAll(".faq-grid button"));

faqButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const faqItem = button.closest(".faq-item");
    const faqAnswer = faqItem?.querySelector(".faq-answer");
    if (!faqAnswer) return;
    const isOpen = button.classList.contains("is-active");

    faqButtons.forEach((item) => item.classList.remove("is-active"));
    document.querySelectorAll(".faq-answer").forEach((answer) => {
      answer.classList.remove("is-visible");
      answer.textContent = "";
    });

    if (isOpen) return;

    button.classList.add("is-active");
    faqAnswer.textContent = button.dataset.answer || "";
    faqAnswer.classList.add("is-visible");
  });
});

const partCopy = {
  "top-cover": {
    title: "Cubierta superior",
    text: "Protege los componentes internos.",
  },
  lcd: {
    title: "Pantalla LCD",
    text: "Navegación y control intuitivos.",
  },
  "color-roll": {
    title: "Rollo de color",
    text: "Colores vivos y gran precisión.",
  },
  "photo-paper": {
    title: "Papel fotográfico",
    text: "Impresiones nítidas y duraderas.",
  },
  motor: {
    title: "Motor",
    text: "Funcionamiento preciso y uniforme.",
  },
  base: {
    title: "Base",
    text: "Estabilidad durante la impresión.",
  },
};

const partInfo = document.querySelector(".part-info");
const partButtons = document.querySelectorAll(".part-hotspot");

partButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const copy = partCopy[button.dataset.part];
    if (!copy || !partInfo) return;

    partButtons.forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    partInfo.innerHTML = `<h3>${copy.title}</h3><p>${copy.text}</p>`;
  });
});
