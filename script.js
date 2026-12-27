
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

const sections = [...document.querySelectorAll("main section[id]")];
const navigationLinks = document.querySelectorAll(".nav-links a");
const progressBar = document.querySelector(".scroll-progress-bar");
let progressUpdatePending = false;

const setActiveNavigation = sectionId => {
    navigationLinks.forEach(link => {
        const isActive =
            link.getAttribute("href") === `#${sectionId}`;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
};

const updateScrollProgress = () => {
    const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress = scrollableHeight > 0
        ? window.scrollY / scrollableHeight
        : 0;
    progressBar.style.transform =
        `scaleX(${Math.min(1, Math.max(0, scrollProgress))})`;

    if (
        scrollableHeight > 0 &&
        window.scrollY >= scrollableHeight - 1
    ) {
        setActiveNavigation(sections[sections.length - 1]?.id || "");
    }

    progressUpdatePending = false;
};

const scheduleProgressUpdate = () => {
    if (!progressUpdatePending) {
        window.requestAnimationFrame(updateScrollProgress);
        progressUpdatePending = true;
    }
};

window.addEventListener("scroll", scheduleProgressUpdate, { passive: true });
window.addEventListener("resize", scheduleProgressUpdate);

updateScrollProgress();

if ("IntersectionObserver" in window) {
    const sectionVisibility = new Map();
    let navigationObserver;

    const observeNavigationSections = () => {
        navigationObserver?.disconnect();
        sectionVisibility.clear();
        sections.forEach(section => sectionVisibility.set(section, false));

        const topMargin = window.innerHeight * 0.18;
        const bottomMargin = window.innerHeight * 0.7;
        navigationObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                sectionVisibility.set(entry.target, entry.isIntersecting);
            });

            const marker = window.innerHeight * 0.24;
            const activeSection = sections
                .filter(section => sectionVisibility.get(section))
                .sort((left, right) =>
                    Math.abs(left.getBoundingClientRect().top - marker) -
                    Math.abs(right.getBoundingClientRect().top - marker)
                )[0];

            const scrollableHeight =
                document.documentElement.scrollHeight - window.innerHeight;
            const isAtPageBottom =
                scrollableHeight > 0 &&
                window.scrollY >= scrollableHeight - 1;

            if (isAtPageBottom) {
                setActiveNavigation(sections[sections.length - 1]?.id || "");
            } else if (activeSection) {
                setActiveNavigation(activeSection.id);
            }
        }, {
            rootMargin: `-${topMargin}px 0px -${bottomMargin}px 0px`,
            threshold: 0
        });

        sections.forEach(section => navigationObserver.observe(section));
    };

    observeNavigationSections();
    window.addEventListener("resize", observeNavigationSections);
} else {
    const updateActiveNavigation = () => {
        const marker = 160;
        let currentSection = sections[0]?.id || "";

        sections.forEach(section => {
            if (section.getBoundingClientRect().top <= marker) {
                currentSection = section.id;
            }
        });

        setActiveNavigation(currentSection);
    };

    let activeUpdatePending = false;
    const scheduleActiveUpdate = () => {
        if (!activeUpdatePending) {
            window.requestAnimationFrame(() => {
                updateActiveNavigation();
                activeUpdatePending = false;
            });
            activeUpdatePending = true;
        }
    };

    window.addEventListener("scroll", scheduleActiveUpdate, { passive: true });
    window.addEventListener("resize", scheduleActiveUpdate);
    updateActiveNavigation();
}


// =========================
// MOTION ENHANCEMENTS
// =========================

const revealTargets = document.querySelectorAll(
    ".section-heading, .about-layout, .expertise-card, .timeline-card, " +
    ".project-card, .credential-card, .contact-inner"
);
const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: "0px 0px -32px 0px"
    });

    revealTargets.forEach(target => {
        target.classList.add("reveal");
        revealObserver.observe(target);
    });

    document.documentElement.classList.add("motion-ready");
}


// =========================
// INTERACTIVE SPOTLIGHT
// =========================

const spotlightMedia = window.matchMedia("(hover: hover) and (pointer: fine)");

if (spotlightMedia.matches && !prefersReducedMotion) {
    document.querySelectorAll("a:not(.skip-link), button").forEach(target => {
        let framePending = false;
        let pointerX = 0;
        let pointerY = 0;

        target.classList.add("spotlight-target");
        target.addEventListener("pointermove", event => {
            if (event.pointerType === "touch") {
                return;
            }

            pointerX = event.clientX;
            pointerY = event.clientY;

            if (framePending) {
                return;
            }

            framePending = true;
            window.requestAnimationFrame(() => {
                const bounds = target.getBoundingClientRect();
                const x = Math.max(0, Math.min(bounds.width, pointerX - bounds.left));
                const y = Math.max(0, Math.min(bounds.height, pointerY - bounds.top));

                target.style.setProperty("--spotlight-x", `${x}px`);
                target.style.setProperty("--spotlight-y", `${y}px`);
                framePending = false;
            });
        }, { passive: true });
    });
}
