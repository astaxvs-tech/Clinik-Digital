document.addEventListener("DOMContentLoaded", () => {
    const menuToggle = document.getElementById("menuToggle");
    const mobileMenu = document.getElementById("mobileMenu");
    const liens = document.querySelectorAll(".navbar .nav-link, .hero-page-link");
    const mobileLinks = document.querySelectorAll(".mobile-nav .mobile-link");
    const pages = document.querySelectorAll(".page");
 
    function ouvrirMenu() {
        mobileMenu.classList.add("open");
        menuToggle.classList.add("open");
        document.body.classList.add("menu-open");
        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.setAttribute("aria-label", "Fermer le menu");
        mobileMenu.setAttribute("aria-hidden", "false");
    }
 
    function fermerMenu() {
        mobileMenu.classList.remove("open");
        menuToggle.classList.remove("open");
        document.body.classList.remove("menu-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Ouvrir le menu");
        mobileMenu.setAttribute("aria-hidden", "true");
    }
 
    menuToggle.addEventListener("click", () => {
        if (mobileMenu.classList.contains("open")) fermerMenu();
        else ouvrirMenu();
    });
 
    function changerPage(nomPage) {
        const pageChoisie = document.getElementById(nomPage);
        if (!pageChoisie) return;
 
        pages.forEach(page => page.classList.remove("active"));
        pageChoisie.classList.add("active");
 
        // Rejoue l'intro animée de la page (si elle en a une)
        if (window.jouerIntroPage) window.jouerIntroPage(nomPage);
 
        liens.forEach(lien => lien.classList.toggle("active", lien.dataset.page === nomPage));
        mobileLinks.forEach(lien => lien.classList.toggle("active", lien.dataset.page === nomPage));
 
        // Attend que la nouvelle page soit affichée et que le navigateur
        // ait recalculé sa mise en page avant de remettre le défilement en haut.
        requestAnimationFrame(() => {
            window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        });
 
        setTimeout(() => {
            if (window.rebuildRibbons) window.rebuildRibbons();
            if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
        }, 150);
    }
 
    liens.forEach(lien => {
        lien.addEventListener("click", (e) => {
            e.preventDefault();
            changerPage(lien.dataset.page);
        });
    });
 
    mobileLinks.forEach(lien => {
        lien.addEventListener("click", (e) => {
            e.preventDefault();
            // Retire d'abord body.menu-open et son overflow: hidden.
            fermerMenu();
 
            // Change ensuite de page ; le scroll sera repositionné après le rendu.
            changerPage(lien.dataset.page);
        });
    });
 
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") fermerMenu();
    });
 
    window.addEventListener("resize", () => {
        if (window.innerWidth > 950) fermerMenu();
    });
});
 
 
/* =========================================
   GSAP : ANIMATIONS AU SCROLL
========================================= */
document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
 
    gsap.registerPlugin(ScrollTrigger);
 
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 
    // Déclaration de toutes les sections
    const about = document.querySelector(".about-intro");
    const expertises = document.querySelector("#expertises");
    const gestionShowcase = document.querySelector(".gestion-showcase");
    const solIntegration = document.querySelector(".solutions-integration-container");
    const solDev = document.querySelector(".solutions-dev-container");
    const engagements = document.querySelector("#engagements");
    const engagementCards = gsap.utils.toArray(".engagement-card");
    const solGestionSection = document.querySelector(".solutions-gestion-section");
    const solGestionContainer = document.querySelector(".solutions-gestion-container");
    const gestionCards = gsap.utils.toArray(".gestion-card");
 
    // SÉCURITÉ ACCESSIBILITÉ (Si l'utilisateur désactive les animations)
    if (prefersReducedMotion) {
        if (about) gsap.set(about, { clearProps: "all" });
        if (expertises) {
            gsap.set(expertises, { clearProps: "all" });
            gsap.set(expertises.querySelectorAll(".expertise-item"), { clearProps: "all" });
            expertises.querySelectorAll(".expertise-item").forEach(item => {
                item.style.position = "relative";
                item.style.inset = "auto";
                item.style.visibility = "visible";
                item.style.opacity = "1";
                item.style.transform = "none";
            });
        }
        if (gestionShowcase) gsap.set(gestionShowcase, { clearProps: "all" });
        if (solIntegration) gsap.set(solIntegration, { clearProps: "all" });
        if (solDev) gsap.set(solDev, { clearProps: "all" });
        if (engagements) gsap.set(engagements, { clearProps: "all" });
        if (engagementCards.length) gsap.set(engagementCards, { clearProps: "all" });
        if (solGestionSection) gsap.set(solGestionSection, { clearProps: "all" });
        const auditParcoursStatique = document.querySelector(".audit-parcours");
        if (auditParcoursStatique) gsap.set(auditParcoursStatique, { clearProps: "all" });
        document.querySelectorAll(".audit-step").forEach(etape => etape.classList.add("on"));
        if (solGestionContainer) gsap.set(solGestionContainer, { clearProps: "all" });
        if (gestionCards.length) gsap.set(gestionCards, { clearProps: "all" });
        
        return;
    }
 
    if (window.innerWidth <= 600) ScrollTrigger.config({ ignoreMobileResize: true });
 
    // Découpe un titre en mots (chaque mot est masqué par un overflow:hidden pour l'effet de montée).
    // Les <br> sont conservés. Retourne les <span> intérieurs à animer.
    function decouperMots(titre) {
        titre.classList.add("split");
        Array.from(titre.childNodes).forEach(enfant => {
            if (enfant.nodeType !== Node.TEXT_NODE) return;
            const mots = enfant.textContent.trim().split(/\s+/).filter(Boolean);
            if (!mots.length) return;
            const frag = document.createDocumentFragment();
            mots.forEach((mot, i) => {
                const w = document.createElement("span");
                w.className = "w";
                w.innerHTML = "<span>" + mot + "</span>";
                frag.appendChild(w);
                if (i < mots.length - 1) frag.appendChild(document.createTextNode(" "));
            });
            enfant.replaceWith(frag);
        });
        return titre.querySelectorAll(".w > span");
    }
 
    // En-tête de section : étiquette qui monte en fondu, titre révélé mot par mot (comme la maquette)
    function animerEntete(section, selLabel, selTitre) {
        const label = section.querySelector(selLabel);
        const titre = section.querySelector(selTitre);
        if (label) {
            gsap.from(label, {
                y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
                scrollTrigger: { trigger: label, start: "top 90%" }
            });
        }
        if (!titre) return;
        gsap.from(decouperMots(titre), {
            yPercent: 110, duration: 0.9, stagger: 0.06, ease: "power4.out",
            scrollTrigger: { trigger: titre, start: "top 88%" }
        });
    }
 
    // 1. QUI SOMMES-NOUS
    // Apparition au scroll terminée avant que le bloc n'atteigne le centre de l'écran,
    // puis opacité maintenue à 1 (aucune disparition pendant la lecture).
    if (about) {
        gsap.set(about, { opacity: 0, y: 40, clipPath: "inset(0 0 100% 0)" });
        gsap.timeline({
            scrollTrigger: { trigger: about, start: "top 98%", end: "top 60%", scrub: 0.3 }
        })
            .to(about, { opacity: 1, duration: 0.5, ease: "none" }, 0)
            .to(about, { y: 0, clipPath: "inset(0 0 0% 0)", duration: 1, ease: "none" }, 0);
    }
 
    // 2. EXPERTISES (Accueil)
    if (expertises) {
        const grid = expertises.querySelector(".expertises-grid");
        const items = gsap.utils.toArray(".expertise-item", expertises);
 
        animerEntete(expertises, ".expertises-label", ".expertises-header h2");
 
        if (grid && items.length === 4) {
            if (window.matchMedia("(min-width: 951px)").matches) {
                // Apparition des cartes une par une (batch, une seule fois)
                gsap.set(items, { autoAlpha: 0, y: 60 });
                ScrollTrigger.batch(items, {
                    start: "top 90%",
                    once: true,
                    onEnter: batch => gsap.to(batch, {
                        autoAlpha: 1,
                        y: 0,
                        stagger: 0.12,
                        duration: 0.8,
                        ease: "power3.out"
                    })
                });
            } else {
                // MOBILE CARROUSEL
                grid.style.display = "block";
                grid.style.position = "relative";
                grid.style.overflow = "hidden";
 
                items.forEach(item => {
                    item.style.position = "relative";
                    item.style.inset = "auto";
                    item.style.visibility = "visible";
                    item.style.opacity = "1";
                    item.style.transform = "none";
                    item.style.display = "block";
                    item.style.paddingRight = "35px";
                });
 
                const heights = items.map(item => item.offsetHeight);
                grid.style.height = Math.max(...heights) + "px";
 
                items.forEach(item => {
                    item.style.position = "absolute";
                    item.style.inset = "0";
                    item.style.width = "100%";
                    item.style.display = "flex";
                    item.style.flexDirection = "column";
                    item.style.justifyContent = "center";
                });
 
                const dotsContainer = document.createElement("ol");
                dotsContainer.className = "expertise-dots";
                items.forEach((_, i) => {
                    const li = document.createElement("li");
                    li.style.cursor = "pointer";
                    li.setAttribute("role", "button");
                    li.setAttribute("tabindex", "0");
                    li.setAttribute("aria-label", "Aller à la partie " + (i + 1));
                    dotsContainer.appendChild(li);
                });
                grid.appendChild(dotsContainer);
                const dots = Array.from(dotsContainer.children);
 
                const n = items.length;
                const DURATION = 0.6;
                const AUTO_DELAY = 2500;
                let currentIndex = 0;
                let isAnimating = false;
                let autoTimer = null;
 
                gsap.set(items, { autoAlpha: 0, x: 60 });
                gsap.set(items[0], { autoAlpha: 1, x: 0 });
                dots[0].classList.add("on");
 
                function goTo(index, direction) {
                    if (isAnimating || index === currentIndex) return;
                    isAnimating = true;
                    const fromItem = items[currentIndex];
                    const toItem = items[index];
                    const outX = direction > 0 ? -60 : 60;
                    const inX = direction > 0 ? 60 : -60;
 
                    gsap.to(fromItem, { autoAlpha: 0, x: outX, duration: DURATION, ease: "power2.inOut" });
                    gsap.set(toItem, { autoAlpha: 0, x: inX });
                    gsap.to(toItem, {
                        autoAlpha: 1, x: 0, duration: DURATION, ease: "power2.inOut",
                        onComplete: () => { isAnimating = false; scheduleNext(); }
                    });
                    dots.forEach((dot, i) => dot.classList.toggle("on", i === index));
                    currentIndex = index;
                }
 
                function next() { goTo((currentIndex + 1) % n, 1); }
                function prev() { goTo((currentIndex - 1 + n) % n, -1); }
                function scheduleNext() { if (autoTimer) clearTimeout(autoTimer); autoTimer = setTimeout(next, AUTO_DELAY); }
                function cancelAuto() { if (autoTimer) clearTimeout(autoTimer); autoTimer = null; }
 
                scheduleNext();
 
                dots.forEach((dot, i) => {
                    dot.addEventListener("click", () => {
                        if (i === currentIndex) return;
                        cancelAuto();
                        goTo(i, i > currentIndex ? 1 : -1);
                    });
                });
 
                let touchStartX = 0, touchStartY = 0;
                const SWIPE_THRESHOLD = 40;
                grid.addEventListener("touchstart", (e) => {
                    if (e.touches.length !== 1) return;
                    touchStartX = e.touches[0].clientX;
                    touchStartY = e.touches[0].clientY;
                }, { passive: true });
 
                grid.addEventListener("touchend", (e) => {
                    if (e.changedTouches.length !== 1) return;
                    const dx = e.changedTouches[0].clientX - touchStartX;
                    const dy = e.changedTouches[0].clientY - touchStartY;
                    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy) * 1.5) return;
                    cancelAuto();
                    if (dx < 0) next(); else prev();
                }, { passive: true });
                requestAnimationFrame(() => ScrollTrigger.refresh());
            }
        }
    }
 
    // 3. GESTION SHOWCASE (Accueil)
    if (gestionShowcase) {
        gsap.set(gestionShowcase, { opacity: 0, y: 40, clipPath: "inset(0 0 100% 0)" });
        gsap.timeline({
            scrollTrigger: { trigger: gestionShowcase, start: "top 85%", end: "top 45%", scrub: 0.5 }
        }).to(gestionShowcase, { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)", duration: 1, ease: "none" });
    }
 
    // 4. SECTIONS BLEUES : le bloc grandit au scroll (clip-path scrub, réversible)
    document.querySelectorAll(".expertises-section.section.dark, .engagements-section.section.dark, .audit-parcours.section.dark").forEach(sec => {
        gsap.fromTo(sec,
            { clipPath: "inset(5% 5% 0% 5% round 48px)" },
            { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
              scrollTrigger: { trigger: sec, start: "top 92%", end: "top 15%", scrub: true }
            }
        );
    });
 
    // 4 bis. À PROPOS : NOS ENGAGEMENTS (en-tête animé + cartes une à une)
    if (engagements) {
        animerEntete(engagements, ".engagements-label", ".engagements-header h2");
 
        if (engagementCards.length) {
            gsap.set(engagementCards, { autoAlpha: 0, y: 60 });
            ScrollTrigger.batch(engagementCards, {
                start: "top 90%",
                once: true,
                onEnter: batch => gsap.to(batch, {
                    autoAlpha: 1,
                    y: 0,
                    stagger: 0.12,
                    duration: 0.8,
                    ease: "power3.out",
                    clearProps: "transform" // rend la main au survol CSS (soulèvement de la carte)
                })
            });
        }
    }
 
    // 5. À PROPOS : PRÉSENTATION INSTITUTIONNELLE
    const aboutInstitution = document.querySelector(".about-institution-container");
    if (aboutInstitution) {
        gsap.set(aboutInstitution, { opacity: 0, y: 40, clipPath: "inset(0 0 100% 0)" });
        gsap.timeline({
            scrollTrigger: { trigger: aboutInstitution, start: "top 85%", end: "top 45%", scrub: 0.8 }
        }).to(aboutInstitution, { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)", duration: 1, ease: "none" });
    }
 
    // 6. À PROPOS : ÉTAPES D'UN PROJET
    const aboutProjectSteps = document.querySelector(".about-project-steps-container");
    if (aboutProjectSteps) {
        gsap.set(aboutProjectSteps, { opacity: 0, y: 40, clipPath: "inset(0 0 100% 0)" });
        gsap.timeline({
            scrollTrigger: { trigger: aboutProjectSteps, start: "top 85%", end: "top 45%", scrub: 0.8 }
        }).to(aboutProjectSteps, { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)", duration: 1, ease: "none" });
    }
 
    // 7. À PROPOS : CTA
    const aboutCta = document.querySelector("#apropos .cta-section");
    if (aboutCta) {
        gsap.from(aboutCta, {
            scrollTrigger: { trigger: aboutCta, start: "top 85%", toggleActions: "play none none none" },
            opacity: 0, y: 40, duration: 0.8, ease: "power2.out"
        });
    }
 
    // 8. SOLUTIONS : INTÉGRATION DE SOLUTIONS MÉTIERS
    if (solIntegration) {
        gsap.set(solIntegration, { opacity: 0, y: 40, clipPath: "inset(0 0 100% 0)" });
        gsap.timeline({
            scrollTrigger: { trigger: solIntegration, start: "top 85%", end: "top 45%", scrub: 0.8 }
        }).to(solIntegration, { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)", duration: 1, ease: "none" });
    }
 
    // 9. SOLUTIONS : DÉVELOPPEMENT SPÉCIFIQUE
    if (solDev) {
        gsap.set(solDev, { opacity: 0, y: 40, clipPath: "inset(0 0 100% 0)" });
        gsap.timeline({
            scrollTrigger: { trigger: solDev, start: "top 85%", end: "top 45%", scrub: 0.8 }
        }).to(solDev, { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)", duration: 1, ease: "none" });
    }
 
    // 10. SOLUTIONS DE GESTION (la section bleue entière grandit au scroll + cartes en batch)
    if (solGestionSection) {
        gsap.fromTo(solGestionSection,
            { clipPath: "inset(5% 5% 0% 5% round 48px)" },
            { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
              scrollTrigger: { trigger: solGestionSection, start: "top 92%", end: "top 15%", scrub: true }
            }
        );
 
        // Apparition des cartes une par une
        if (gestionCards.length > 0) {
            gsap.set(gestionCards, { autoAlpha: 0, y: 60 });
            ScrollTrigger.batch(gestionCards, {
                start: "top 90%",
                once: true,
                onEnter: batch => gsap.to(batch, { 
                    autoAlpha: 1, 
                    y: 0, 
                    stagger: 0.12, 
                    duration: 0.8, 
                    ease: "power3.out" 
                })
            });
        }
    }
 
    // 11. AUDIT ET CONSEIL (animations de la maquette)
    const auditPage = document.querySelector("#audit-conseil");
    if (auditPage) {
        // Intro du premier bloc : grille, fil d'Ariane, titre mot par mot, texte (rejouée à chaque arrivée sur la page)
        const auditTitre = auditPage.querySelector(".page-hero h1");
        const auditMots = auditTitre ? decouperMots(auditTitre) : [];
        const auditIntro = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
        auditIntro
            .from(auditPage.querySelector(".page-hero__grid"), { opacity: 0, scale: 1.1, duration: 1.4, ease: "power2.out" }, 0)
            .from(auditPage.querySelectorAll(".breadcrumb, .about-page-kicker"), { y: 20, opacity: 0, duration: 0.7, stagger: 0.1 }, 0.4)
            .from(auditMots, { yPercent: 120, rotate: 5, transformOrigin: "0 100%", duration: 1, stagger: 0.07 }, 0.5)
            .from(auditPage.querySelector(".about-page-content p"), { y: 30, opacity: 0, duration: 0.8 }, 1);
        window.jouerIntroPage = (nomPage) => { if (nomPage === "audit-conseil") auditIntro.restart(); };
 
        // Notre approche : titre mot par mot + texte qui s'éclaire au fil du scroll
        const auditApproche = auditPage.querySelector(".audit-approach-container");
        if (auditApproche) {
            animerEntete(auditApproche, ".audit-approach-label", ".audit-approach-left h2");
            const lit = auditApproche.querySelector(".audit-lit");
            lit.querySelectorAll("p").forEach(p => {
                p.innerHTML = p.textContent.split(" ").map(mot => '<span class="aw">' + mot + "</span>").join(" ");
            });
            gsap.fromTo(lit.querySelectorAll(".aw"), { opacity: 0.18 }, {
                opacity: 1, stagger: 0.08, ease: "none",
                scrollTrigger: { trigger: lit, start: "top 80%", end: "bottom 55%", scrub: true }
            });
        }
 
        // Le parcours (section bleue : le clip-path est géré par le bloc 4)
        const auditParcours = auditPage.querySelector(".audit-parcours");
        if (auditParcours) {
            animerEntete(auditParcours, ".audit-parcours-label", ".audit-parcours-header h2");
 
            const wrap = auditParcours.querySelector(".audit-steps-wrap");
            const etapes = gsap.utils.toArray(".audit-step", auditParcours);
            if (wrap && etapes.length) {
                // La ligne se remplit avec le scroll (réversible) et allume les étapes une à une
                gsap.to(wrap, {
                    "--p": 1, ease: "none",
                    scrollTrigger: {
                        trigger: wrap, start: "top 75%", end: "bottom 60%", scrub: true,
                        onUpdate: self => etapes.forEach((etape, i) => {
                            etape.classList.toggle("on", self.progress >= i / (etapes.length - 1) - 0.02);
                        })
                    }
                });
                gsap.from(etapes, {
                    y: 30, opacity: 0, stagger: 0.12, duration: 0.7,
                    scrollTrigger: { trigger: wrap, start: "top 85%" }
                });
            }
        }
 
        // Bannière finale
        const auditCta = auditPage.querySelector(".cta-section");
        if (auditCta) {
            gsap.from(auditCta, {
                y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
                scrollTrigger: { trigger: auditCta, start: "top 90%" }
            });
        }
    }
});
 
 
/* =========================================
   RUBANS ANIMÉS (Multi-pages)
========================================= */
document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
 
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const svgNS = "http://www.w3.org/2000/svg";
 
    const ribbonConfigs = [
        {
            svgId: "ribbon-accueil",
            containerId: "accueil",
            paths: {
                blue: 'M1050 60 C700 40 520 260 640 420 S980 640 760 900 S120 1000 200 1300 S900 1500 800 1900 S150 2100 260 2500 S900 2800 700 3200 S200 3500 500 3900',
                orange: 'M1100 200 C800 240 760 520 520 560 S150 760 420 1000 S960 1200 600 1500 S100 1700 450 2000 S1000 2300 640 2600 S100 2900 300 3300 S900 3600 520 3950'
            }
        },
        {
            svgId: "ribbon-apropos",
            containerId: "apropos",
            paths: {
                blue: 'M-100 100 C400 200 800 500 600 1200 S200 2000 700 2800 S900 3400 400 3900',
                orange: 'M-100 300 C500 400 700 700 500 1400 S100 2200 600 3000 S800 3600 300 4100'
            }
        },
        {
            svgId: "ribbon-audit",
            containerId: "audit-conseil",
            paths: {
                blue: 'M1050 60 C700 40 520 260 640 420 S980 640 760 900 S120 1000 200 1300 S900 1500 800 1900 S150 2100 260 2500 S900 2800 700 3200 S200 3500 500 3900',
                orange: 'M1100 200 C800 240 760 520 520 560 S150 760 420 1000 S960 1200 600 1500 S100 1700 450 2000 S1000 2300 640 2600 S100 2900 300 3300 S900 3600 520 3950'
            }
        },
        {
            svgId: "ribbon-solutions",
            containerId: "solutions",
            paths: {
                blue: 'M1100 100 C700 200 300 500 500 1200 S800 2000 300 2800 S100 3400 600 3900'
            }
        }
    ];
 
    const mainDefs = document.createElementNS(svgNS, "defs");
    mainDefs.innerHTML = `
        <linearGradient id="rbBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0a2a6c"/>
            <stop offset="50%" stop-color="#1d6bff"/>
            <stop offset="100%" stop-color="#0d47b5"/>
        </linearGradient>
        <linearGradient id="rbSolutions" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2563eb"/>
            <stop offset="50%" stop-color="#3b82f6"/>
            <stop offset="100%" stop-color="#60a5fa"/>
        </linearGradient>
        <linearGradient id="rbTrace" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#93c5fd"/>
            <stop offset="45%" stop-color="#60a5fa"/>
            <stop offset="100%" stop-color="#3b82f6"/>
        </linearGradient>
    `;
 
    const controllers = [];
 
    const initRibbon = (config) => {
        const svg = document.getElementById(config.svgId);
        const container = document.getElementById(config.containerId);
        if (!svg || !container) return;
 
        svg.appendChild(mainDefs.cloneNode(true));
 
        let paths = {};
        let proxy = { p: 0 };
        let updateP = null;
        let st = null;
 
        const buildSVG = () => {
            Array.from(svg.children).forEach(child => {
                if (child.tagName !== "defs") svg.removeChild(child);
            });
 
            const W = Math.max(container.clientWidth, 900);
            const H = container.offsetHeight;
            if (W === 0 || H === 0) return;
 
            svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
            const scaled = (d) => d.replace(/(-?\d+)\s(-?\d+)/g, (m, x, y) => `${x * W / 1000} ${y * H / 4000}`);
 
            const createPath = (className, d, transform = "") => {
                const path = document.createElementNS(svgNS, "path");
                path.setAttribute("class", className);
                path.setAttribute("d", d);
                path.setAttribute("pathLength", "1");
                if (transform) path.setAttribute("transform", transform);
                svg.appendChild(path);
                return path;
            };
 
            const isSolutions = config.containerId === "solutions";
            const blueClass = isSolutions ? "rb--blue-electric" : "rb--blue";
 
            paths.shadow = createPath("rb--shadow", scaled(config.paths.blue), "translate(14 18)");
            paths.blue = createPath(blueClass, scaled(config.paths.blue));
 
            if (!isSolutions) {
                paths.orange = createPath("rb--orange", scaled(config.paths.orange));
            }
 
            paths.hl = createPath("rb--hl", scaled(config.paths.blue), "translate(-5 -6)");
            
            if (isSolutions) {
                paths.trace = createPath("rb--trace", scaled(config.paths.blue));
                paths.trace.style.strokeDasharray = "0.12 0.88";
                paths.trace.style.strokeDashoffset = "0.12";
                paths.trace.style.opacity = "0";
            }
        };
 
        const paint = () => {
            if (!paths.shadow) return;
            const p = proxy.p;
            const LAG = [0, 0, 0.06, 0];
 
            if (paths.shadow) paths.shadow.style.strokeDashoffset = 1 - Math.max(0, p);
            if (paths.blue)   paths.blue.style.strokeDashoffset   = 1 - Math.max(0, p - LAG[1]);
            if (paths.orange) paths.orange.style.strokeDashoffset = 1 - Math.max(0, p - LAG[2]);
            if (paths.hl)     paths.hl.style.strokeDashoffset     = 1 - Math.max(0, p - LAG[3]);
 
            if (paths.trace) {
                const TRACE_LEN = 0.12;
                const FADE_START = 0.12;
                const FADE_END = 0.22;
 
                let traceOpacity;
                if (p < FADE_START) {
                    traceOpacity = 0;
                } else if (p < FADE_END) {
                    traceOpacity = 0.95 * (p - FADE_START) / (FADE_END - FADE_START);
                } else {
                    traceOpacity = 0.95;
                }
 
                paths.trace.style.strokeDashoffset = String(TRACE_LEN - p);
                paths.trace.style.opacity = String(traceOpacity);
            }
 
            const baseWidth = window.innerWidth <= 960 ? 0.6 : 1;
            svg.style.setProperty("--rw", (0.65 + (0.55 * p)) * baseWidth);
        };
 
        buildSVG();
 
        if (prefersReducedMotion) {
            gsap.set(svg.querySelectorAll("path"), { strokeDashoffset: 0 });
            if (paths.trace) paths.trace.style.opacity = "0";
            return;
        }
 
        updateP = gsap.quickTo(proxy, "p", {
            duration: 0.7,
            ease: "power2.out",
            onUpdate: paint
        });
 
        st = ScrollTrigger.create({
            trigger: container,
            start: "top bottom",
            end: "bottom top",
            onUpdate: (self) => {
                if (container.offsetHeight > 0) {
                    updateP(self.progress);
                }
            }
        });
 
        if (window.innerWidth <= 600) {
            st.disable();
        }
        
        controllers.push({ buildSVG, paint, proxy, updateP, st });
    };
 
    ribbonConfigs.forEach(initRibbon);
 
    window.rebuildRibbons = () => {
        const isMobile = window.innerWidth <= 600;
        controllers.forEach((ctrl, index) => {
            const container = document.getElementById(ribbonConfigs[index].containerId);
            if (!container || container.offsetHeight === 0) return;
 
            if (isMobile) {
                if (ctrl.st) ctrl.st.disable();
            } else {
                ctrl.buildSVG();
                if (ctrl.st) {
                    ctrl.st.enable();
                    ctrl.st.refresh();
                }
            }
        });
    };
 
    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            window.rebuildRibbons();
            ScrollTrigger.refresh();
        }, 250);
    });
});
 
 
/* =========================================
   RAFRAICHISSEMENT
========================================= */
function rafraichirAnimations() {
    if (typeof ScrollTrigger === "undefined") return;
    ScrollTrigger.refresh();
}
 
if (document.fonts && document.fonts.ready) document.fonts.ready.then(rafraichirAnimations);
document.querySelectorAll("img").forEach(img => {
    if (!img.complete) {
        img.addEventListener("load", rafraichirAnimations, { once: true });
        img.addEventListener("error", rafraichirAnimations, { once: true });
    }
});
window.addEventListener("load", rafraichirAnimations);
 
/* =========================================
   FORMATION : ANIMATIONS DE LA PAGE
========================================= */
document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
 
    gsap.registerPlugin(ScrollTrigger);
 
    const page = document.getElementById("formation");
    if (!page) return;
 
    // Mouvement réduit : tout reste visible et statique
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
 
    // Découpe un titre en mots (effet de montée), les <br> sont conservés
    function decouperTitre(titre) {
        titre.classList.add("split");
        Array.from(titre.childNodes).forEach(enfant => {
            if (enfant.nodeType !== Node.TEXT_NODE) return;
            const mots = enfant.textContent.trim().split(/\s+/).filter(Boolean);
            if (!mots.length) return;
            const frag = document.createDocumentFragment();
            mots.forEach((mot, i) => {
                const w = document.createElement("span");
                w.className = "w";
                w.innerHTML = "<span>" + mot + "</span>";
                frag.appendChild(w);
                if (i < mots.length - 1) frag.appendChild(document.createTextNode(" "));
            });
            enfant.replaceWith(frag);
        });
        return titre.querySelectorAll(".w > span");
    }
 
    // En-tête de section : étiquette en fondu + titre mot par mot
    function animerEnteteFormation(section, selLabel, selTitre) {
        const label = section.querySelector(selLabel);
        const titre = section.querySelector(selTitre);
        if (label) {
            gsap.from(label, {
                y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
                scrollTrigger: { trigger: label, start: "top 90%" }
            });
        }
        if (!titre) return;
        gsap.from(decouperTitre(titre), {
            yPercent: 110, duration: 0.9, stagger: 0.06, ease: "power4.out",
            scrollTrigger: { trigger: titre, start: "top 88%" }
        });
    }
 
    // Cartes qui apparaissent une par une
    function animerCartes(cartes) {
        if (!cartes.length) return;
        gsap.set(cartes, { autoAlpha: 0, y: 60 });
        ScrollTrigger.batch(cartes, {
            start: "top 90%",
            once: true,
            onEnter: batch => gsap.to(batch, {
                autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.8, ease: "power3.out",
                clearProps: "transform" // rend la main au survol CSS
            })
        });
    }
 
    // 1. Intro du premier bloc (rejouée à chaque arrivée sur la page)
    const titreHero = page.querySelector(".page-hero h1");
    const motsHero = titreHero ? decouperTitre(titreHero) : [];
    const introFormation = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
    introFormation
        .from(page.querySelector(".page-hero__grid"), { opacity: 0, scale: 1.1, duration: 1.4, ease: "power2.out" }, 0)
        .from(page.querySelectorAll(".breadcrumb, .about-page-kicker"), { y: 20, opacity: 0, duration: 0.7, stagger: 0.1 }, 0.4)
        .from(motsHero, { yPercent: 120, rotate: 5, transformOrigin: "0 100%", duration: 1, stagger: 0.07 }, 0.5)
        .from(page.querySelector(".about-page-content p"), { y: 30, opacity: 0, duration: 0.8 }, 1)
        .from(page.querySelector(".formation-hero-actions"), { y: 30, opacity: 0, duration: 0.8 }, 1.15);
 
    const introPrecedente = window.jouerIntroPage;
    window.jouerIntroPage = (nomPage) => {
        if (introPrecedente) introPrecedente(nomPage);
        if (nomPage === "formation") introFormation.restart();
    };
 
    // 2. Modalités
    const modalites = page.querySelector(".formation-modalites-container");
    if (modalites) {
        animerEnteteFormation(modalites, ".formation-kicker", "h2");
        animerCartes(gsap.utils.toArray(".formation-card", modalites));
    }
 
    // 3. Niveaux d'apprentissage : titre + texte qui s'éclaire mot à mot au scroll
    const niveaux = page.querySelector(".formation-levels");
    if (niveaux) {
        animerEnteteFormation(niveaux, ".formation-kicker", ".formation-levels-left h2");
        const lit = niveaux.querySelector(".formation-lit");
        if (lit) {
            lit.querySelectorAll("p").forEach(p => {
                p.innerHTML = p.textContent.split(" ").map(mot => '<span class="fo-aw">' + mot + "</span>").join(" ");
            });
            gsap.fromTo(lit.querySelectorAll(".fo-aw"), { opacity: 0.18 }, {
                opacity: 1, stagger: 0.08, ease: "none",
                scrollTrigger: { trigger: lit, start: "top 80%", end: "bottom 55%", scrub: true }
            });
        }
    }
 
    // 4. Thématiques (section bleue qui grandit au scroll)
    const themes = page.querySelector(".formation-themes");
    if (themes) {
        gsap.fromTo(themes,
            { clipPath: "inset(5% 5% 0% 5% round 48px)" },
            { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none",
              scrollTrigger: { trigger: themes, start: "top 92%", end: "top 15%", scrub: true }
            }
        );
        animerEnteteFormation(themes, ".formation-themes-label", ".formation-themes-header h2");
 
        const intro = themes.querySelector(".formation-themes-intro");
        if (intro) {
            gsap.from(intro, {
                y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
                scrollTrigger: { trigger: intro, start: "top 90%" }
            });
        }
        animerCartes(gsap.utils.toArray(".formation-theme-card", themes));
    }
 
    // 5. Bannière finale
    const ctaFormation = page.querySelector(".cta-section");
    if (ctaFormation) {
        gsap.from(ctaFormation, {
            y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
            scrollTrigger: { trigger: ctaFormation, start: "top 90%" }
        });
    }
});
 
 
/* =========================================
   FORMATION : RUBAN « FLUX » (version PC uniquement)
   - tracé dessiné dans le temps (et non au scroll)
   - impulsions orange qui circulent en boucle
   - point lumineux qui suit la position de lecture
========================================= */
document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
 
    const svg = document.getElementById("ribbon-formation");
    const page = document.getElementById("formation");
    if (!svg || !page) return;
 
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const estPC = () => window.innerWidth > 950;
 
    const TRACE = 'M1100 150 C900 350 300 250 350 600 S950 800 650 1150 S100 1400 300 1800 S900 2100 700 2500 S200 2800 450 3300 S900 3700 600 3950';
    const mise = (d, W, H) => d.replace(/(-?\d+)\s(-?\d+)/g, (m, x, y) => `${x * W / 1000} ${y * H / 4000}`);
 
    svg.innerHTML = `
        <defs>
            <linearGradient id="rbfGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#60a5fa"/>
                <stop offset="50%" stop-color="#1d6bff"/>
                <stop offset="100%" stop-color="#0d47b5"/>
            </linearGradient>
        </defs>
        <path class="rbf-glow" pathLength="1"/>
        <path class="rbf-line" pathLength="1"/>
        <path class="rbf-flow" pathLength="1"/>
        <circle class="rbf-halo" r="18"/>
        <circle class="rbf-dot" r="6"/>
    `;
 
    const glow = svg.querySelector(".rbf-glow");
    const ligne = svg.querySelector(".rbf-line");
    const flux = svg.querySelector(".rbf-flow");
    const halo = svg.querySelector(".rbf-halo");
    const point = svg.querySelector(".rbf-dot");
 
    const etat = { p: 0 };
    let longueur = 0;
 
    const placerPoint = (p) => {
        if (!longueur) return;
        const pt = ligne.getPointAtLength(longueur * Math.min(1, Math.max(0, p)));
        point.setAttribute("cx", pt.x);
        point.setAttribute("cy", pt.y);
        halo.setAttribute("cx", pt.x);
        halo.setAttribute("cy", pt.y);
    };
 
    const construire = () => {
        if (!estPC()) return;
        const W = Math.max(page.clientWidth, 900);
        const H = page.offsetHeight;
        if (!H) return;
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
        const d = mise(TRACE, W, H);
        [glow, ligne, flux].forEach(p => p.setAttribute("d", d));
        longueur = ligne.getTotalLength();
        placerPoint(etat.p);
    };
 
    // État initial : rien de visible tant que la page n'est pas ouverte
    gsap.set([glow, ligne], { strokeDasharray: 1, strokeDashoffset: reduit ? 0 : 1 });
    gsap.set(flux, { strokeDashoffset: 0, opacity: 0 });
    gsap.set([point, halo], { opacity: 0 });
 
    // Impulsions en boucle (une période de dash = 0.05)
    const boucleFlux = gsap.to(flux, {
        strokeDashoffset: -0.05, duration: 2.2, ease: "none", repeat: -1, paused: true
    });
    const pulsation = gsap.to(halo, {
        attr: { r: 28 }, duration: 1.2, ease: "sine.inOut", yoyo: true, repeat: -1, paused: true
    });
 
    const dessin = gsap.timeline({ paused: true });
    dessin
        .fromTo([glow, ligne], { strokeDashoffset: 1 }, {
            strokeDashoffset: 0, duration: 2.4, ease: "power2.inOut", stagger: 0.15
        }, 0)
        .to(flux, { opacity: 0.9, duration: 1, ease: "power1.out" }, 1.6)
        .to([point, halo], { opacity: 1, duration: 0.6, ease: "power1.out" }, 2);
 
    const demarrer = () => {
        if (!estPC()) return;
        construire();
        if (reduit) return; // tracé statique, sans animation
        dessin.restart();
        boucleFlux.resume();
        pulsation.resume();
    };
 
    const arreter = () => {
        boucleFlux.pause();
        pulsation.pause();
    };
 
    // Le point lumineux suit la zone de lecture
    const versPoint = gsap.quickTo(etat, "p", {
        duration: 0.9, ease: "power3.out", onUpdate: () => placerPoint(etat.p)
    });
 
    if (!reduit) {
        ScrollTrigger.create({
            trigger: page,
            start: "top bottom",
            end: "bottom top",
            onUpdate: () => {
                const H = page.offsetHeight;
                if (!H || !longueur || !estPC()) return;
                const haut = page.getBoundingClientRect().top + window.scrollY;
                const p = (window.scrollY + window.innerHeight * 0.5 - haut) / H;
                versPoint(Math.min(1, Math.max(0, p)));
            }
        });
    }
 
    // S'insère dans les mécanismes existants sans les modifier
    const introPrecedente = window.jouerIntroPage;
    window.jouerIntroPage = (nomPage) => {
        if (introPrecedente) introPrecedente(nomPage);
        if (nomPage === "formation") demarrer();
        else arreter();
    };
 
    const rebuildPrecedent = window.rebuildRibbons;
    window.rebuildRibbons = () => {
        if (rebuildPrecedent) rebuildPrecedent();
        construire();
    };
});
 
 
/* =========================================
   CONTACT : ANIMATIONS DE LA PAGE
========================================= */
document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
 
    gsap.registerPlugin(ScrollTrigger);
 
    const page = document.getElementById("contact");
    if (!page) return;
 
    // Mouvement réduit : tout reste visible et statique
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
 
    // Découpe un titre en mots (effet de montée), les <br> sont conservés
    function decouperTitreContact(titre) {
        titre.classList.add("split");
        Array.from(titre.childNodes).forEach(enfant => {
            if (enfant.nodeType !== Node.TEXT_NODE) return;
            const mots = enfant.textContent.trim().split(/\s+/).filter(Boolean);
            if (!mots.length) return;
            const frag = document.createDocumentFragment();
            mots.forEach((mot, i) => {
                const w = document.createElement("span");
                w.className = "w";
                w.innerHTML = "<span>" + mot + "</span>";
                frag.appendChild(w);
                if (i < mots.length - 1) frag.appendChild(document.createTextNode(" "));
            });
            enfant.replaceWith(frag);
        });
        return titre.querySelectorAll(".w > span");
    }
 
    // 1. Intro du premier bloc (rejouée à chaque arrivée sur la page)
    const titreHero = page.querySelector(".page-hero h1");
    const motsHero = titreHero ? decouperTitreContact(titreHero) : [];
    const introContact = gsap.timeline({ paused: true, defaults: { ease: "power4.out" } });
    introContact
        .from(page.querySelector(".page-hero__grid"), { opacity: 0, scale: 1.1, duration: 1.4, ease: "power2.out" }, 0)
        .from(page.querySelectorAll(".breadcrumb, .about-page-kicker"), { y: 20, opacity: 0, duration: 0.7, stagger: 0.1 }, 0.4)
        .from(motsHero, { yPercent: 120, rotate: 5, transformOrigin: "0 100%", duration: 1, stagger: 0.07 }, 0.5)
        .from(page.querySelector(".about-page-content p"), { y: 30, opacity: 0, duration: 0.8 }, 1);
 
    const introPrecedente = window.jouerIntroPage;
    window.jouerIntroPage = (nomPage) => {
        if (introPrecedente) introPrecedente(nomPage);
        if (nomPage === "contact") introContact.restart();
    };
 
    // 2. Coordonnées : étiquette, titre mot par mot, téléphones, infos
    const gauche = page.querySelector(".contact-left");
    if (gauche) {
        const label = gauche.querySelector(".contact-kicker");
        const titre = gauche.querySelector("h2");
        if (label) {
            gsap.from(label, {
                y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
                scrollTrigger: { trigger: label, start: "top 90%" }
            });
        }
        if (titre) {
            gsap.from(decouperTitreContact(titre), {
                yPercent: 110, duration: 0.9, stagger: 0.06, ease: "power4.out",
                scrollTrigger: { trigger: titre, start: "top 88%" }
            });
        }
        [".contact-tels", ".contact-infos"].forEach(sel => {
            const bloc = gauche.querySelector(sel);
            if (!bloc) return;
            gsap.from(bloc, {
                y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
                scrollTrigger: { trigger: bloc, start: "top 90%" }
            });
        });
    }
 
    // 3. Formulaire
    const formulaire = page.querySelector(".contact-form");
    if (formulaire) {
        gsap.from(formulaire, {
            y: 50, opacity: 0, duration: 0.9, ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: { trigger: formulaire, start: "top 90%" }
        });
    }
});
 
 
/* =========================================
   CONTACT : FORMULAIRE
========================================= */
document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contactForm");
    const msg = document.getElementById("contactFormMsg");
    if (!form || !msg) return;
 
    const FORM_ENDPOINT = ""; // à renseigner (ex. Formspree / API) : tant qu'il est vide, aucun envoi n'est simulé
    const dire = (texte, couleur) => { msg.style.color = couleur; msg.textContent = texte; };
 
    // Les boutons « Demander des renseignements » (page Formation) pré-remplissent le message
    document.addEventListener("click", (e) => {
        const bouton = e.target.closest('[data-sujet="formation"]');
        if (!bouton) return;
        form.elements.message.value = "Bonjour, je souhaite obtenir des renseignements sur vos formations.";
        form.elements.message.classList.remove("invalid");
    });
 
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        let ok = true;
        form.querySelectorAll("input, textarea").forEach(champ => {
            const invalide = !champ.value.trim() || (champ.type === "email" && !/^\S+@\S+\.\S+$/.test(champ.value));
            champ.classList.toggle("invalid", invalide);
            if (invalide) ok = false;
        });
        if (!ok) return dire("Merci de renseigner correctement tous les champs.", "#d33");
        if (!FORM_ENDPOINT) return dire("L’envoi en ligne n’est pas encore activé : merci de nous contacter par téléphone.", "#b85200");
        try {
            const r = await fetch(FORM_ENDPOINT, { method: "POST", headers: { Accept: "application/json" }, body: new FormData(form) });
            if (!r.ok) throw new Error(r.status);
            dire("Merci, votre message a bien été envoyé.", "#1a8a4a");
            form.reset();
        } catch (err) {
            dire("Échec de l’envoi. Merci de réessayer ou de nous appeler.", "#d33");
        }
    });
});
 
 
/* =========================================
   CONTACT : RUBAN ANIMÉ DE LA MAQUETTE (version PC uniquement)
   Même principe que les autres pages : tracé dessiné au scroll,
   largeur qui évolue, ombre / bleu / orange / reflet.
========================================= */
document.addEventListener("DOMContentLoaded", () => {
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;
 
    const svg = document.getElementById("ribbon-contact");
    const container = document.getElementById("contact");
    if (!svg || !container) return;
 
    const svgNS = "http://www.w3.org/2000/svg";
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const estPC = () => window.innerWidth > 950;
 
    const CHEMINS = {
        blue: 'M1050 60 C700 40 520 260 640 420 S980 640 760 900 S120 1000 200 1300 S900 1500 800 1900 S150 2100 260 2500 S900 2800 700 3200 S200 3500 500 3900',
        orange: 'M1100 200 C800 240 760 520 520 560 S150 760 420 1000 S960 1200 600 1500 S100 1700 450 2000 S1000 2300 640 2600 S100 2900 300 3300 S900 3600 520 3950'
    };
    const mise = (d, W, H) => d.replace(/(-?\d+)\s(-?\d+)/g, (m, x, y) => `${x * W / 1000} ${y * H / 4000}`);
 
    // Dégradé propre à cette page (identifiant distinct, donc toujours résolu)
    const defs = document.createElementNS(svgNS, "defs");
    defs.innerHTML = `
        <linearGradient id="rbContactBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0a2a6c"/>
            <stop offset="50%" stop-color="#1d6bff"/>
            <stop offset="100%" stop-color="#0d47b5"/>
        </linearGradient>`;
    svg.appendChild(defs);
 
    const paths = {};
    const proxy = { p: 0 };
    const LAG = [0, 0, 0.06, 0];
 
    const peindre = () => {
        if (!paths.shadow) return;
        const p = proxy.p;
        paths.shadow.style.strokeDashoffset = 1 - Math.max(0, p - LAG[0]);
        paths.blue.style.strokeDashoffset = 1 - Math.max(0, p - LAG[1]);
        paths.orange.style.strokeDashoffset = 1 - Math.max(0, p - LAG[2]);
        paths.hl.style.strokeDashoffset = 1 - Math.max(0, p - LAG[3]);
        svg.style.setProperty("--rw", 0.65 + 0.55 * p);
    };
 
    const construire = () => {
        Array.from(svg.children).forEach(enfant => {
            if (enfant.tagName !== "defs") svg.removeChild(enfant);
        });
        if (!estPC()) return;
 
        const W = Math.max(container.clientWidth, 900);
        const H = container.offsetHeight;
        if (!H) return;
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
 
        const creer = (classe, d, transform = "") => {
            const path = document.createElementNS(svgNS, "path");
            path.setAttribute("class", classe);
            path.setAttribute("d", d);
            path.setAttribute("pathLength", "1");
            if (transform) path.setAttribute("transform", transform);
            svg.appendChild(path);
            return path;
        };
 
        paths.shadow = creer("rb--shadow", mise(CHEMINS.blue, W, H), "translate(14 18)");
        paths.blue = creer("rb--blue", mise(CHEMINS.blue, W, H));
        paths.blue.style.stroke = "url(#rbContactBlue)";
        paths.orange = creer("rb--orange", mise(CHEMINS.orange, W, H));
        paths.hl = creer("rb--hl", mise(CHEMINS.blue, W, H), "translate(-5 -6)");
 
        if (reduit) {
            proxy.p = 1;
        }
        peindre();
    };
 
    // Mouvement réduit : tracé complet et statique
    if (reduit) {
        const rebuildStatique = window.rebuildRibbons;
        window.rebuildRibbons = () => {
            if (rebuildStatique) rebuildStatique();
            construire();
        };
        return;
    }
 
    const versP = gsap.quickTo(proxy, "p", { duration: 0.7, ease: "power2.out", onUpdate: peindre });
 
    const st = ScrollTrigger.create({
        trigger: container,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
            if (container.offsetHeight > 0 && estPC()) versP(self.progress);
        }
    });
 
    const synchroniser = () => {
        construire();
        if (!estPC()) { st.disable(); return; }
        st.enable();
        st.refresh();
        if (container.offsetHeight > 0) versP(st.progress);
    };
 
    // S'insère dans les mécanismes existants sans les modifier
    const introPrecedente = window.jouerIntroPage;
    window.jouerIntroPage = (nomPage) => {
        if (introPrecedente) introPrecedente(nomPage);
        if (nomPage === "contact") synchroniser();
    };
 
    const rebuildPrecedent = window.rebuildRibbons;
    window.rebuildRibbons = () => {
        if (rebuildPrecedent) rebuildPrecedent();
        synchroniser();
    };
});