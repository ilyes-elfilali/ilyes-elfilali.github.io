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
