# ASCII Beer — animiert

Bierglas aus ASCII-Art in genau 16 Farben, mit Blasen, die per
JavaScript Zeichen für Zeichen nach oben steigen.

## Start

Einfach `index.html` im Browser öffnen:

    open -a "Google Chrome" index.html

## Dateien

| Datei        | Inhalt                                            |
|--------------|---------------------------------------------------|
| index.html   | Markup (Glas-Container, Schatten, PROST!)         |
| styles.css   | Layout, Glow, 16-Farben-Palette                   |
| script.js    | Glas-Geometrie, Blasen-Simulation, Renderloop     |

## Wie die Animation funktioniert

- Das Glas besteht aus 25 Textzeilen; Zeile 1–7 (Rand + Schaum)
  und 25 (Boden) sind statisch.
- Die Bierzeilen 8–24 werden alle 160 ms neu gerendert. Blasen
  (`o`, `O`, `°`) wandern dabei eine Zeile nach oben, wabern
  seitlich, entstehen unten neu und platzen an der Schaumkante.
- Bei `prefers-reduced-motion` wird nur ein statisches Bild gezeigt.
