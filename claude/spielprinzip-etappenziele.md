# Spielprinzip: Etappenziele (0.1.25)

**Stand:** Vorschlag von Claude als Chefentwickler, am 01.12.2026 umgesetzt, weil Lukas die Umsetzung „selbstorganisiert bis zum Live gehen“ freigegeben hat. Ziele, Zahlen, Namen der Etappen und alle Texte sind **Entwürfe** – Lukas legt sie fest.

## Warum
Der Probelauf über 52 Spielwochen hat gezeigt: Nach etwa einem halben Spieljahr sind alle Wachstumshebel ausgereizt, und das Spiel sagt dem Spieler nie, worauf er hinarbeiten kann. Ziele geben eine Richtung, ohne an der Wirtschaft zu drehen.

## Regeln
- Es gibt 4 Etappen mit zusammen 20 Zielen (Liste in `src/inhalte/ziele.js`).
- Ein Ziel ist erreicht, sobald eine Zahl einen Wert erreicht: gefeierte Gottesdienste, meiste Besucher in einer Veranstaltung, bekannte Menschen, Ehrenamtliche, Mitglieder, Dauerspender, Bekanntheit, verschiedene fertige Räume, abgeschlossene Forschungen.
- Einmal erreicht bleibt erreicht, auch wenn die Zahl später wieder sinkt.
- Ziele bringen **kein Geld und keine Boni** – sie werden abgehakt. (Bewusst so, damit sie das Balancing nicht verändern.)
- Geprüft wird einmal pro Spielstunde. Ist ein Ziel erreicht, erscheint unten rechts kurz „Ziel erreicht: …“.
- Alle Etappen sind von Anfang an sichtbar; spätere sind blasser.
- Alte Spielstände: Was schon erreicht ist, wird beim ersten Laden still abgehakt.

## Bedienung
Knopf „Ziele 3/20“ oben neben „Mitglieder“ öffnet das Fenster mit allen Etappen, Haken und Fortschrittsbalken.

## Offen für Lukas
- Welche Ziele, welche Zahlen, wie die Etappen heißen.
- Soll es am Ende einer Etappe eine Belohnung oder ein eigenes Fenster geben?
- Soll die letzte Etappe ein „Spielziel“ sein (Abspann, Weiterspielen möglich)?
