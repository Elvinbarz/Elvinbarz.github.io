
// =========================
// MOBILE NAVIGATION
// =========================

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

const closeMenu = () => {
    navLinks.classList.remove("show");
    menuToggle.setAttribute("aria-expanded", "false");
};

menuToggle.addEventListener("click", () => {
    const isOpen = !navLinks.classList.contains("show");

    navLinks.classList.toggle("show", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && navLinks.classList.contains("show")) {
        closeMenu();
        menuToggle.focus();
    }
});

document.addEventListener("click", event => {
    if (
        navLinks.classList.contains("show") &&
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
    ) {
        closeMenu();
    }
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
        closeMenu();
    }
});


// =========================
// AUTOMATIC COPYRIGHT YEAR
// =========================

const currentYear = new Date().getFullYear();
const copyright = document.querySelector("footer p");

copyright.textContent =
    `\u00a9 ${currentYear} Mark Elvin N. Bardon. All rights reserved.`;


// =========================
// ACTIVE NAVIGATION LINK
// =========================

const sections = document.querySelectorAll("main section");
const navigationLinks = document.querySelectorAll(".nav-links a");
let scrollUpdatePending = false;

const updateActiveNavigation = () => {
    const marker = 160;
    let currentSection = sections[0]?.id || "";

    sections.forEach(section => {
        if (section.getBoundingClientRect().top <= marker) {
            currentSection = section.id;
        }
    });

    navigationLinks.forEach(link => {
        const isActive =
            link.getAttribute("href") === `#${currentSection}`;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });

    scrollUpdatePending = false;
};

window.addEventListener("scroll", () => {
    if (!scrollUpdatePending) {
        window.requestAnimationFrame(updateActiveNavigation);
        scrollUpdatePending = true;
    }
});

updateActiveNavigation();
