# journal

```
index.html        the map (builds itself from entries.js)
entries.js        THE LIST — one line per entry
style.css         the look of everything
map.js, entry.js  the moving parts, no need to touch
entries/
  _template.html  blank entry to copy
  2026-12-09.html one page per day
  images/         photos, named by date
```

## adding a day

1. Copy `entries/_template.html` and rename it with the date, e.g. `2026-12-14.html`.
2. In the copy, replace `{{TITLE}}` with the title and `{{DATE}}` with the date
   (Cmd+F → replace all). Then write.
3. Put the photos in `entries/images/` as `2026-12-14.jpg` (the one on the map),
   `2026-12-14-b.jpg`, `2026-12-14-c.jpg` ... Delete any photo blocks you don't need.
4. Add one line to `entries.js` — copy the last line and change the date, title,
   file names, and where it sits on the map (`x`, `y`) and how big (`w`).

The number, date, day of the week and the ← → links fill in by themselves.

## moving things around on an entry page

Anything inside a `<section class="row">` has `style="--c: 2 / 6"`.
The page is 12 columns wide; that means "start at column 2, stop before 6".
Change the numbers to move or resize things.

## before uploading photos

Shrink them to about 1600px wide so the pages load quickly.
The sample photos are just grey placeholders — replace or delete them.
