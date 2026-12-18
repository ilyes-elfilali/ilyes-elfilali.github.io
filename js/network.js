// Fond animé de la page d'accueil : un petit réseau vivant
// - des nœuds (comme des routeurs) reliés entre eux quand ils sont proches
// - des paquets de données qui voyagent d'un nœud à l'autre le long des liens
// - la souris agit comme un nœud de plus : les nœuds proches se connectent à elle
// Les couleurs suivent le thème clair / sombre. Si le visiteur a désactivé les
// animations dans son système, le réseau est dessiné une fois, sans mouvement.

(function () {
    var section = document.getElementById("about");
    if (!section) return;

    var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    var canvas = document.createElement("canvas");
    canvas.className = "network-bg";
    canvas.setAttribute("aria-hidden", "true");
    section.insertBefore(canvas, section.firstChild);
    var ctx = canvas.getContext("2d");

    var LINK_DISTANCE = 140;   // distance max (px) pour relier deux nœuds
    var MOUSE_DISTANCE = 180;  // distance max pour se relier à la souris
    var nodes = [];
    var packets = [];
    var mouse = null;
    var width = 0;
    var height = 0;
    var running = false;

    // Couleur d'accent selon le thème (cyan en sombre, bleu en clair)
    function accent() {
        return document.documentElement.getAttribute("data-theme") === "dark" ? "100, 255, 218" : "0, 119, 182";
    }

    function resize() {
        var ratio = window.devicePixelRatio || 1;
        width = section.clientWidth;
        height = section.clientHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        // Nombre de nœuds proportionnel à la surface (moins sur téléphone)
        var count = Math.round(width * height / 16000);
        count = Math.max(18, Math.min(count, 70));
        nodes = [];
        for (var i = 0; i < count; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.35,
                vy: (Math.random() - 0.5) * 0.35
            });
        }
        packets = [];
        if (reduceMotion) draw();
    }

    function distance(a, b) {
        var dx = a.x - b.x;
        var dy = a.y - b.y;
        return Math.sqrt(dx * dx + dy * dy);
    }

    // Envoie de temps en temps un paquet entre deux nœuds reliés
    function sendPacket() {
        if (packets.length > 12) return;
        var from = nodes[Math.floor(Math.random() * nodes.length)];
        var neighbours = nodes.filter(function (n) {
            return n !== from && distance(n, from) < LINK_DISTANCE;
        });
        if (!neighbours.length) return;
        var to = neighbours[Math.floor(Math.random() * neighbours.length)];
        packets.push({ from: from, to: to, progress: 0 });
    }

    function draw() {
        var color = accent();
        ctx.clearRect(0, 0, width, height);

        // Liens entre nœuds proches : plus ils sont proches, plus le trait est visible
        for (var i = 0; i < nodes.length; i++) {
            for (var j = i + 1; j < nodes.length; j++) {
                var d = distance(nodes[i], nodes[j]);
                if (d < LINK_DISTANCE) {
                    ctx.strokeStyle = "rgba(" + color + "," + (0.25 * (1 - d / LINK_DISTANCE)) + ")";
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.stroke();
                }
            }
        }

        // Liens vers la souris
        if (mouse) {
            nodes.forEach(function (n) {
                var d = distance(n, mouse);
                if (d < MOUSE_DISTANCE) {
                    ctx.strokeStyle = "rgba(" + color + "," + (0.6 * (1 - d / MOUSE_DISTANCE)) + ")";
                    ctx.beginPath();
                    ctx.moveTo(n.x, n.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            });
        }

        // Nœuds
        ctx.fillStyle = "rgba(" + color + ", 0.55)";
        nodes.forEach(function (n) {
            ctx.beginPath();
            ctx.arc(n.x, n.y, 2.2, 0, Math.PI * 2);
            ctx.fill();
        });

        // Paquets : petits carrés lumineux qui avancent sur les liens
        ctx.fillStyle = "rgba(" + color + ", 0.95)";
        packets.forEach(function (p) {
            var x = p.from.x + (p.to.x - p.from.x) * p.progress;
            var y = p.from.y + (p.to.y - p.from.y) * p.progress;
            ctx.fillRect(x - 2.5, y - 2.5, 5, 5);
        });
    }

    function update() {
        nodes.forEach(function (n) {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > width) n.vx *= -1;   // rebond sur les bords
            if (n.y < 0 || n.y > height) n.vy *= -1;
        });

        packets.forEach(function (p) { p.progress += 0.012; });
        packets = packets.filter(function (p) {
            // un paquet se perd si le lien est coupé (nœuds trop éloignés) ou s'il est arrivé
            return p.progress < 1 && distance(p.from, p.to) < LINK_DISTANCE * 1.2;
        });
        if (Math.random() < 0.06) sendPacket();
    }

    function loop() {
        if (!running) return;
        update();
        draw();
        requestAnimationFrame(loop);
    }

    function start() {
        if (running || reduceMotion) return;
        running = true;
        requestAnimationFrame(loop);
    }

    function stop() {
        running = false;
    }

    // La souris : position relative à la section
    section.addEventListener("mousemove", function (e) {
        var rect = section.getBoundingClientRect();
        mouse = { x: e.clientX - rect.left, y: e.clientY - rect.top };
        if (reduceMotion) draw();
    });
    section.addEventListener("mouseleave", function () {
        mouse = null;
        if (reduceMotion) draw();
    });

    // Redessine avec la bonne couleur quand on change de thème
    var toggle = document.getElementById("theme-toggle");
    if (toggle) toggle.addEventListener("click", function () { setTimeout(draw, 0); });

    // Économie : l'animation s'arrête quand la section n'est plus à l'écran ou l'onglet est caché
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
            entries[0].isIntersecting ? start() : stop();
        }).observe(section);
    } else {
        start();
    }
    document.addEventListener("visibilitychange", function () {
        document.hidden ? stop() : start();
    });

    // Redimensionne quand la section change de taille (fenêtre, ou menu masqué par la languette)
    var resizeTimer;
    function scheduleResize() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 150);
    }
    if ("ResizeObserver" in window) {
        new ResizeObserver(scheduleResize).observe(section);
    } else {
        window.addEventListener("resize", scheduleResize);
    }

    resize();
    draw();
})();
