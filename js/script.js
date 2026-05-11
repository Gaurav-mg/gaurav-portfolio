const body = document.body;
const header = document.getElementById("site-header");
const navToggle = document.getElementById("nav-toggle");
const navMenu = document.getElementById("nav-menu");
const navLinks = document.querySelectorAll(".nav-link");
const themeToggle = document.getElementById("theme-toggle");
const sections = document.querySelectorAll("section[id]");
const scrollTopButton = document.getElementById("scroll-top");
const typedText = document.getElementById("typed-text");
const contactForm = document.querySelector("[data-contact-form]");
const formStatus = document.querySelector("[data-form-status]");
const galleryUpload = document.querySelector("[data-gallery-upload]");
const galleryGrid = document.querySelector("[data-gallery-grid]");
const lightbox = document.getElementById("gallery-lightbox");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxCaption = document.getElementById("lightbox-caption");
const lightboxClose = document.querySelector(".lightbox-close");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const uploadedImageUrls = new Set();

// Loading transition.
window.addEventListener("load", () => {
  window.setTimeout(() => body.classList.add("loaded"), 450);
});

// Mobile navigation.
navToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("is-open");
  navToggle.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  body.classList.toggle("nav-open", isOpen);
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("is-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation");
    body.classList.remove("nav-open");
  });
});

// Theme switcher.
function getCurrentTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function updateThemeToggle(theme) {
  if (!themeToggle) return;

  const isLight = theme === "light";
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
}

function setTheme(theme, shouldSave = true) {
  const nextTheme = theme === "light" ? "light" : "dark";

  if (nextTheme === "light") {
    document.documentElement.dataset.theme = "light";
  } else {
    document.documentElement.removeAttribute("data-theme");
  }

  updateThemeToggle(nextTheme);

  if (shouldSave) {
    try {
      localStorage.setItem("portfolio-theme", nextTheme);
    } catch (error) {
      // Theme switching still works even if browser storage is unavailable.
    }
  }
}

setTheme(getCurrentTheme(), false);

themeToggle.addEventListener("click", () => {
  const nextTheme = getCurrentTheme() === "light" ? "dark" : "light";
  body.classList.add("theme-switching");
  setTheme(nextTheme);

  window.setTimeout(() => {
    body.classList.remove("theme-switching");
  }, 600);
});

// Typing effect.
const typeItems = [
  "responsive websites",
  "AI-focused ideas",
  "clean interfaces",
  "DSA solutions",
];

let typeIndex = 0;
let charIndex = 0;
let isDeleting = false;

function typeLoop() {
  if (!typedText) return;

  const current = typeItems[typeIndex];
  typedText.textContent = current.slice(0, charIndex);

  if (!isDeleting && charIndex < current.length) {
    charIndex += 1;
    window.setTimeout(typeLoop, 75);
    return;
  }

  if (!isDeleting && charIndex === current.length) {
    isDeleting = true;
    window.setTimeout(typeLoop, 1200);
    return;
  }

  if (isDeleting && charIndex > 0) {
    charIndex -= 1;
    window.setTimeout(typeLoop, 42);
    return;
  }

  isDeleting = false;
  typeIndex = (typeIndex + 1) % typeItems.length;
  window.setTimeout(typeLoop, 250);
}

if (reduceMotion) {
  typedText.textContent = typeItems[0];
} else {
  typeLoop();
}

// Scroll reveal animations.
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.16,
    rootMargin: "0px 0px -70px 0px",
  }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

// Active navigation and sticky header state.
function updateScrollState() {
  const scrollPosition = window.scrollY + 130;
  let currentSection = "hero";

  sections.forEach((section) => {
    if (scrollPosition >= section.offsetTop) {
      currentSection = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${currentSection}`);
  });

  header.classList.toggle("scrolled", window.scrollY > 24);
  scrollTopButton.classList.toggle("show", window.scrollY > 600);
}

window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("resize", updateScrollState);
updateScrollState();

scrollTopButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});

// Contact form feedback for the static site.
contactForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "Thanks! Your message is ready to be connected to a form service.";
  contactForm.reset();

  window.setTimeout(() => {
    formStatus.textContent = "";
  }, 4500);
});

// Photo gallery uploads and lightbox.
function openLightbox(src, altText) {
  lightboxImage.src = src;
  lightboxImage.alt = altText;
  lightboxCaption.textContent = altText;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  body.classList.add("lightbox-open");
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  body.classList.remove("lightbox-open");
  lightboxImage.src = "";
  lightboxImage.alt = "";
  lightboxCaption.textContent = "";
}

function registerGalleryItem(item) {
  item.addEventListener("click", () => {
    openLightbox(item.dataset.lightboxSrc, item.dataset.lightboxAlt);
  });
}

document.querySelectorAll(".gallery-item").forEach(registerGalleryItem);

galleryUpload.addEventListener("change", (event) => {
  const files = Array.from(event.target.files).filter((file) => file.type.startsWith("image/"));
  const fragment = document.createDocumentFragment();

  files.forEach((file) => {
    const imageUrl = URL.createObjectURL(file);
    const altText = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ") || "Uploaded gallery photo";
    const item = document.createElement("button");
    const image = document.createElement("img");

    uploadedImageUrls.add(imageUrl);
    item.className = "gallery-item reveal is-visible";
    item.type = "button";
    item.dataset.lightboxSrc = imageUrl;
    item.dataset.lightboxAlt = altText;
    image.src = imageUrl;
    image.alt = altText;
    item.appendChild(image);
    registerGalleryItem(item);
    fragment.appendChild(item);
  });

  galleryGrid.insertBefore(fragment, galleryGrid.firstChild);
  galleryUpload.value = "";
});

lightboxClose.addEventListener("click", closeLightbox);

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
    closeLightbox();
  }
});

window.addEventListener("beforeunload", () => {
  uploadedImageUrls.forEach((imageUrl) => URL.revokeObjectURL(imageUrl));
});

// Animated particle background.
const canvas = document.getElementById("particle-canvas");
const context = canvas.getContext("2d");
let particles = [];
let canvasWidth = 0;
let canvasHeight = 0;
let pixelRatio = 1;

function resizeCanvas() {
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;
  canvas.width = Math.floor(canvasWidth * pixelRatio);
  canvas.height = Math.floor(canvasHeight * pixelRatio);
  canvas.style.width = `${canvasWidth}px`;
  canvas.style.height = `${canvasHeight}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const particleCount = Math.min(80, Math.max(32, Math.floor((canvasWidth * canvasHeight) / 18000)));
  particles = Array.from({ length: particleCount }, () => ({
    x: Math.random() * canvasWidth,
    y: Math.random() * canvasHeight,
    vx: (Math.random() - 0.5) * 0.35,
    vy: (Math.random() - 0.5) * 0.35,
    radius: Math.random() * 1.8 + 0.7,
  }));
}

function drawParticles() {
  context.clearRect(0, 0, canvasWidth, canvasHeight);

  particles.forEach((particle, index) => {
    if (!reduceMotion) {
      particle.x += particle.vx;
      particle.y += particle.vy;

      if (particle.x < 0 || particle.x > canvasWidth) particle.vx *= -1;
      if (particle.y < 0 || particle.y > canvasHeight) particle.vy *= -1;
    }

    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fillStyle = "rgba(34, 211, 238, 0.62)";
    context.fill();

    for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
      const nextParticle = particles[nextIndex];
      const dx = particle.x - nextParticle.x;
      const dy = particle.y - nextParticle.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < 130) {
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(nextParticle.x, nextParticle.y);
        context.strokeStyle = `rgba(34, 211, 238, ${0.12 - distance / 1400})`;
        context.lineWidth = 1;
        context.stroke();
      }
    }
  });

  if (!reduceMotion) {
    window.requestAnimationFrame(drawParticles);
  }
}

resizeCanvas();
drawParticles();
window.addEventListener("resize", resizeCanvas);
