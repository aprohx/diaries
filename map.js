/* Builds the homepage map from ENTRIES (in entries.js).
   You shouldn't need to edit this file to add entries. */

(function () {
  const vp = document.getElementById("viewport");
  const map = document.getElementById("map");
  const svg = document.getElementById("threads");
  const list = document.getElementById("list");
  const coords = document.getElementById("coords");

  const entries = [...ENTRIES].sort((a, b) => a.date.localeCompare(b.date));
  const days = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

  function fmt(iso) {
    const [y, m, d] = iso.split("-");
    return d + "." + m + "." + y;
  }
  function day(iso) {
    return days[new Date(iso + "T12:00:00").getDay()];
  }
  function no(i) {
    return "no." + String(i + 1).padStart(3, "0");
  }

  /* ---- place the photos ---- */
  const nodes = entries.map((e, i) => {
    const a = document.createElement("a");
    a.className = "node";
    a.href = e.page;
    a.style.left = e.x + "px";
    a.style.top = e.y + "px";
    a.style.width = e.w + "px";
    a.innerHTML =
      '<img src="' + e.img + '" alt="' + e.title + '" draggable="false">' +
      '<span class="meta"><span>' + no(i) + "</span><span>" + fmt(e.date) +
      '</span><span class="mute">' + e.title + "</span></span>";
    map.appendChild(a);

    a.addEventListener("mouseenter", () => focus(i, true));
    a.addEventListener("mouseleave", () => focus(i, false));
    return a;
  });

  /* ---- the plain list view ---- */
  entries.slice().reverse().forEach((e) => {
    const i = entries.indexOf(e);
    const a = document.createElement("a");
    a.href = e.page;
    a.innerHTML =
      "<span>" + no(i) + '</span><span class="d mute">' + fmt(e.date) + " " + day(e.date) +
      '</span><span class="t">' + e.title + "</span>";
    list.appendChild(a);
  });

  document.getElementById("count").textContent =
    String(entries.length).padStart(3, "0") + " entries";

  document.getElementById("toggle").addEventListener("click", (ev) => {
    const on = document.body.classList.toggle("show-list");
    ev.target.textContent = on ? "map" : "list";
  });

  /* ---- hairlines between consecutive entries ---- */
  function center(n) {
    return [n.offsetLeft + n.offsetWidth / 2, n.offsetTop + n.offsetHeight / 2];
  }

  // a gently wandering line from one photo to the next
  function thread(p, q, seed) {
    const dx = q[0] - p[0], dy = q[1] - p[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.max(10, Math.round(len / 18));
    const amp = 16 + (seed % 4) * 7;
    const waves = 1.5 + (seed % 3);
    const pts = [];
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const off = Math.sin(t * Math.PI * waves + seed) * amp * Math.sin(Math.PI * t);
      pts.push([p[0] + dx * t + nx * off, p[1] + dy * t + ny * off]);
    }
    // smooth the points into curves
    let d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += " C" + c1.map((v) => v.toFixed(1)).join(" ") + " " +
           c2.map((v) => v.toFixed(1)).join(" ") + " " +
           p2.map((v) => v.toFixed(1)).join(" ");
    }
    return d;
  }

  let paths = [];
  function draw() {
    svg.innerHTML = "";
    paths = [];
    for (let i = 1; i < nodes.length; i++) {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", thread(center(nodes[i - 1]), center(nodes[i]), i * 7));
      path.dataset.a = i - 1;
      path.dataset.b = i;
      svg.appendChild(path);
      paths.push(path);
    }
  }

  function focus(i, on) {
    map.classList.toggle("focus", on);
    nodes[i].classList.toggle("on", on);
    paths.forEach((p) => {
      if (+p.dataset.a === i || +p.dataset.b === i) p.classList.toggle("on", on);
    });
  }

  // redraw once every photo has loaded (so heights are known)
  const imgs = map.querySelectorAll("img");
  let left = imgs.length;
  function done() { if (--left <= 0) { draw(); home(); } }
  imgs.forEach((img) => {
    if (img.complete) done();
    else { img.addEventListener("load", done); img.addEventListener("error", done); }
  });
  draw();

  /* ---- open the map centered on the newest entry ---- */
  // center the view on the middle of all the photos
  function home() {
    if (!nodes.length) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    nodes.forEach((n) => {
      x0 = Math.min(x0, n.offsetLeft); y0 = Math.min(y0, n.offsetTop);
      x1 = Math.max(x1, n.offsetLeft + n.offsetWidth); y1 = Math.max(y1, n.offsetTop + n.offsetHeight);
    });
    vp.scrollLeft = (x0 + x1) / 2 - vp.clientWidth / 2;
    vp.scrollTop = (y0 + y1) / 2 - vp.clientHeight / 2;
  }
  home();
  document.getElementById("home").addEventListener("click", (e) => {
    e.preventDefault();
    vp.scrollTo({ left: 0, top: 0 });
    home();
  });

  /* ---- live position readout ---- */
  function readout() {
    coords.textContent =
      "x " + String(Math.round(vp.scrollLeft)).padStart(4, "0") +
      "   y " + String(Math.round(vp.scrollTop)).padStart(4, "0");
  }
  vp.addEventListener("scroll", readout);
  readout();

  /* ---- drag to move around (mouse); touch scrolls natively ---- */
  let down = false, moved = false, sx, sy, sl, st;
  vp.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    down = true; moved = false;
    sx = e.clientX; sy = e.clientY; sl = vp.scrollLeft; st = vp.scrollTop;
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!moved && Math.hypot(dx, dy) > 4) { moved = true; vp.classList.add("dragging"); }
    if (moved) { vp.scrollLeft = sl - dx; vp.scrollTop = st - dy; }
  });
  window.addEventListener("pointerup", () => {
    down = false;
    vp.classList.remove("dragging");
  });
  // a drag shouldn't count as clicking a photo
  map.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
})();
