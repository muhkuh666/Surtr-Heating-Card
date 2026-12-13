<img src="images/icon.png" width="96" align="right" alt="Surtr">

# 🔥 Surtr Heating Card

**Advanced Heating Card for Wolf boilers – flame, flow, cycles & consumption**

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-orange.svg)](https://hacs.xyz)
[![Release](https://img.shields.io/github/v/release/muhkuh666/Surtr-Heating-Card)](https://github.com/muhkuh666/Surtr-Heating-Card/releases)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20me%20a%20coffee-Muhkuh666-yellow?logo=buymeacoffee)](https://buymeacoffee.com/muhkuh666)

Eine Home-Assistant-Dashboard-Karte für Wolf-Gasthermen (z. B. **CGB-2**), die über **ISM7** und das Add-on **Ism7MQTT** eingebunden sind.
Benannt nach **Surtr**, dem Feuerriesen aus Muspelheim. Die Karte gehört zur Familie von
[Thor](https://github.com/muhkuh666/thor-weather-card), [Sleipnir](https://github.com/muhkuh666/Sleipnir-Car-Card),
[Aura](https://github.com/muhkuh666/Aura-Climate-Card) und [Helios](https://github.com/muhkuh666).

![Live](images/live.png)

## Funktionen

| Reiter | Inhalt |
|---|---|
| **Live** | Animierte Therme: Die Flamme wächst mit dem Modulationsgrad, Vor- und Rücklauf fließen, die Pumpe dreht sich, das 3-Wege-Ventil zeigt Heizung oder Warmwasser. Dazu Kacheln für Vorlauf/Soll, Rücklauf, Spreizung, Modulation, Pumpe, Abgas und Außentemperatur, eine Anzeige für den Anlagendruck mit Sollbereich und ein Verlaufsdiagramm. |
| **Warmwasser** | Speicher mit Ist- und Solltemperatur, Ladeanimation, Ventilstellung, Status des BM-2 und Legionellenschutz (Tage seit der letzten Aufheizung auf ≥ 65 °C). |
| **Takt** | Takt-Ampel (Ø Brennerlaufzeit pro Start), Starts in 24 h und 7 Tagen, Starts pro Stunde als Balken, Gesamtwerte (Starts pro Brennerstunde, Brenneranteil, Betriebsjahre) und die takt-relevanten Parameter. |
| **Verbrauch** | Gas heute, Woche, Monat, Jahr und letzte Periode, umgerechnet in kWh und Kosten. |
| **Effizienz** | Mit der Integration [Surtr Optimizer](https://github.com/muhkuh666/Surtr-Optimizer): Effizienz-Score, kWh pro Gradtag (wetterbereinigt), Ø Laufzeit, Starts pro Tag, Brennwertanteil, Warmwasser-Anteil mit Trend gegenüber 30 Tagen und Tagesbalken. |
| **Experte** | Alle Parameter der Therme (number/select) nach Gruppen sortiert. Auf Wunsch direkt änderbar, mit Sicherheitsabfrage. |

Außerdem zeigt die Karte **automatische Hinweise**, z. B. bei niedrigem Anlagendruck, starkem Takten, zu hoher Spreizung, hoher Abgastemperatur, einem STB-Fehler oder ausgeschaltetem Warmwasser.

| Takt-Analyse | Effizienz | Warmwasser | Experte |
|---|---|---|---|
| ![Takt](images/takt.png) | ![Effizienz](images/eff.png) | ![Warmwasser](images/ww.png) | ![Experte](images/expert.png) |

## Installation

### HACS (benutzerdefiniertes Repository)
1. HACS → ⋮ → *Benutzerdefinierte Repositories* → `https://github.com/muhkuh666/Surtr-Heating-Card`, Typ **Dashboard**.
2. *Surtr Heating Card* installieren und den Browser neu laden.

### Manuell
`surtr-heating-card.js` nach `/config/www/` kopieren und als Ressource eintragen:
```yaml
url: /local/surtr-heating-card.js
type: module
```

## Konfiguration

Alles lässt sich im **grafischen Editor** einstellen. Minimal reicht:

```yaml
type: custom:surtr-heating-card
```

Die Karte erkennt die Ism7MQTT-Entitäten automatisch (z. B. `sensor.wolf_cgb2_0x3_180005_kesseltemperatur` → Präfix `wolf_cgb2_0x3`).
Entitäten anderer Wolf-Geräte (z. B. Außentemperatur oder Warmwasser-Status vom BM-2) werden ebenfalls gefunden. Jede Zuordnung lässt sich im Editor überschreiben.

### Beispiel mit allen wichtigen Optionen

```yaml
type: custom:surtr-heating-card
title: Surtr
theme: ember                 # ember | inferno | muspel | gold | aurora | frost | glacier | midnight | ha | light | dark
default_tab: live            # live | ww | takt | gas | eff | expert
history_hours: 24
show_live: true
show_ww: true
show_takt: true
show_gas: true
show_eff: true
show_expert: true
show_header_chips: true
show_hints: true
show_chart: true
animations: true
hide_unknown: true
# Warmwasser
ww_legionella_entity: input_datetime.warmwasser_65_grad
ww_legionella_temp: 65
ww_legionella_days: 7
# Takt-Analyse
starts_today_entity: counter.brennerstarts_heute
takt_good_min: 15            # Ø Laufzeit ab der die Ampel grün ist (min)
takt_bad_min: 8              # Ø Laufzeit unter der sie rot ist (min)
starts_day_warn: 40
# Verbrauch
gas_today: sensor.gas_heute
gas_month: sensor.gas_monat
gas_unit_kwh_factor: 10.3    # Brennwert × Zustandszahl
gas_price: 0.11              # pro kWh
currency: €
# Effizienz (Surtr Optimizer)
optimizer_entity: sensor.surtr_optimizer_efficiency_score
eff_days: 30
# Grenzwerte
pressure_min: 1.0               # darunter rot (Störung 107 „Druck HK“ droht)
pressure_opt: 1.3               # grün ab; Faustregel: Gebäudehöhe in m / 10 + 0,3–0,5 bar
pressure_max: 2.5
abgas_warn: 80
# Experte
expert_edit: false           # true = Parameter schreibbar
expert_confirm: true
```

### Entitäten manuell zuordnen (optional)
`entity_<rolle>`, z. B. `entity_kessel`, `entity_ruecklauf`, `entity_modulation`, `entity_brenner`, `entity_pumpe`,
`entity_pumpe_drehzahl`, `entity_ventil`, `entity_druck`, `entity_abgas`, `entity_aussen`, `entity_betriebsart`,
`entity_ww`, `entity_wwsoll`, `entity_ww_status`, `entity_starts`, `entity_brennerstunden`, `entity_netzstunden` …

## ⚠️ Hinweis zum Experten-Modus
Im Experten-Modus werden Werte über ISM7 **direkt in die Therme geschrieben**. Falsche Einstellungen können den Betrieb beeinträchtigen.
Ändere Parameter nur, wenn du weißt, was sie bewirken. Die Nutzung erfolgt auf eigene Verantwortung.

## Unterstützen
Wenn dir die Karte gefällt: [☕ Buy Me a Coffee](https://buymeacoffee.com/muhkuh666)

## Lizenz
MIT © muhkuh666
