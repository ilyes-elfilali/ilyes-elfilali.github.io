// Thème clair / sombre avec la languette
// - au premier passage : suit le réglage du système (clair ou sombre)
// - ensuite : retient le choix du visiteur (localStorage)

(function () {
    var html = document.documentElement;

    function savedTheme() {
        try {
            return localStorage.getItem("theme");
        } catch (e) {
            return null;
        }
    }

    // Appliqué tout de suite (script chargé dans <head>) pour éviter un flash de couleur
    var theme = savedTheme() ||
        (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    html.setAttribute("data-theme", theme);

    document.addEventListener("DOMContentLoaded", function () {
        var tab = document.getElementById("theme-toggle");
        if (!tab) return;

        function sync() {
            tab.setAttribute("aria-checked", html.getAttribute("data-theme") === "dark" ? "true" : "false");
        }
        sync();

        tab.addEventListener("click", function () {
            var next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
            html.setAttribute("data-theme", next);
            try {
                localStorage.setItem("theme", next);
            } catch (e) {}
            sync();
        });
    });
})();

// Languette : masque / affiche la barre de gauche, et retient le choix
(function () {
    function saved() {
        try { return localStorage.getItem("nav-hidden") === "1"; } catch (e) { return false; }
    }
    document.addEventListener("DOMContentLoaded", function () {
        var tab = document.getElementById("nav-tab");
        if (!tab) return;

        function apply(hidden) {
            document.body.classList.toggle("nav-hidden", hidden);
            tab.setAttribute("aria-expanded", hidden ? "false" : "true");
            var en = document.documentElement.lang === "en";
            tab.setAttribute("aria-label", hidden ? (en ? "Show menu" : "Afficher le menu") : (en ? "Hide menu" : "Masquer le menu"));
        }
        apply(saved());

        tab.addEventListener("click", function () {
            var hidden = !document.body.classList.contains("nav-hidden");
            apply(hidden);
            try { localStorage.setItem("nav-hidden", hidden ? "1" : "0"); } catch (e) {}
        });
    });
})();

// Langue : retient la version choisie avec le sélecteur FR / EN,
// pour que l'adresse principale du site ouvre la bonne langue la prochaine fois
(function () {
    try { localStorage.setItem("lang", document.documentElement.lang); } catch (e) {}
})();
