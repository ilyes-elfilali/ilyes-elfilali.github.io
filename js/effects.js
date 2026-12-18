// Effets visuels du site
// 1. Texte façon terminal qui s'écrit lettre par lettre
// 2. Sections qui apparaissent en douceur au défilement
// Si le visiteur a désactivé les animations dans son système, tout reste fixe.

(function () {
    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- 1. Texte terminal ---------- */
    // Phrases affichées les unes après les autres : lues dans l'attribut
    // data-phrases de la page (séparées par |), pour avoir FR et EN
    var typed = document.getElementById("typed-text");
    var phrases = typed && typed.getAttribute("data-phrases")
        ? typed.getAttribute("data-phrases").split("|")
        : [typed ? typed.textContent : ""];

    if (typed && !reduceMotion) {
        var phraseIndex = 0;
        var charIndex = 0;
        var deleting = false;

        function tick() {
            var phrase = phrases[phraseIndex];

            if (deleting) {
                charIndex--;
            } else {
                charIndex++;
            }
            typed.textContent = phrase.substring(0, charIndex);

            var delay = deleting ? 35 : 70;          // vitesse d'effacement / d'écriture

            if (!deleting && charIndex === phrase.length) {
                delay = 1800;                         // pause quand la phrase est complète
                deleting = true;
            } else if (deleting && charIndex === 0) {
                deleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                delay = 400;                          // petite pause avant la phrase suivante
            }

            setTimeout(tick, delay);
        }

        typed.textContent = "";
        setTimeout(tick, 600);
    }

    /* ---------- 2. Apparition au défilement ---------- */
    if (reduceMotion || !("IntersectionObserver" in window)) return;

    var blocks = document.querySelectorAll(".resume-section-content");

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);     // l'animation ne se joue qu'une fois
            }
        });
    }, { threshold: 0.15 });

    blocks.forEach(function (block) {
        block.classList.add("reveal");                 // ajouté par JS : sans JS, tout reste visible
        observer.observe(block);
    });

    // Filet de sécurité : si on saute directement plus bas (lien, touche Fin...),
    // on affiche aussi les sections déjà dépassées.
    var pending = false;
    window.addEventListener("scroll", function () {
        if (pending) return;
        pending = true;
        setTimeout(function () {                      // au plus une vérification toutes les 100 ms
            pending = false;
            document.querySelectorAll(".reveal:not(.is-visible)").forEach(function (block) {
                if (block.getBoundingClientRect().top < window.innerHeight) {
                    block.classList.add("is-visible");
                    observer.unobserve(block);
                }
            });
        }, 100);
    }, { passive: true });
})();

/* ---------- 3. Heure locale (France) qui défile en direct ---------- */
(function () {
    var clock = document.getElementById("local-time");
    if (!clock) return;
    function update() {
        clock.textContent = new Date().toLocaleTimeString(document.documentElement.lang === "en" ? "en-GB" : "fr-FR", { timeZone: "Europe/Paris" });
    }
    update();
    setInterval(update, 1000);
})();
