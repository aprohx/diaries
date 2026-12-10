/* Fills in the top strip and the previous / next links on an entry page,
   using ENTRIES from entries.js. You shouldn't need to edit this. */

(function () {
  const entries = [...ENTRIES].sort((a, b) => a.date.localeCompare(b.date));
  const here = location.pathname.split("/").pop();
  const i = entries.findIndex((e) => e.page.split("/").pop() === here);
  if (i < 0) return;

  const e = entries[i];
  const [y, m, d] = e.date.split("-");
  const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

  const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  set("no", "no." + String(i + 1).padStart(3, "0"));
  set("date", d + "." + m + "." + y);
  set("day", days[new Date(e.date + "T12:00:00").getDay()]);
  document.title = e.title + " — journal";

  function link(id, other, label) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!other) { el.classList.add("mute"); el.removeAttribute("href"); return; }
    const [oy, om, od] = other.date.split("-");
    el.href = other.page.split("/").pop();
    el.textContent = label.replace("%", od + "." + om);
  }
  link("prev", entries[i - 1], "← %");
  link("next", entries[i + 1], "% →");
})();
