# Clima Smart Card

Scheda Lovelace per [Clima Smart](https://github.com/post43/ha-clima-smart) dalla 0.4.0. Si aggiorna separatamente dall'integrazione. La regolazione, l'apprendimento e la priorità VMC rimangono nel componente Home Assistant.

## Installazione con HACS

[Apri in HACS](https://my.home-assistant.io/redirect/hacs_repository/?owner=post43&repository=clima-smart-card&category=plugin)

1. Configura Clima Smart con una zona per ogni split.
2. In HACS → ⋮ → Repository personalizzati aggiungi https://github.com/post43/clima-smart-card nella categoria **Dashboard (Plancia)**. Scarica **Clima Smart Card**.
3. Nelle risorse delle plance verifica che sia presente un solo modulo per questa scheda. Mantieni la voce HACS con l'eventuale suffisso di versione. Solo se manca aggiungi `/hacsfiles/clima-smart-card/clima-smart-card.js` come modulo JavaScript.
4. Se usavi la scheda inclusa nella 0.4.0, rimuovi dalle risorse solo il riferimento a `/clima_smart/static/clima-smart.js?v=0.4.0` o alla vecchia copia `/local/clima-smart.js`. Mantieni l'integrazione e le zone.
5. Ricarica completamente la pagina. Aggiungi la scheda dalla galleria o usa una scheda Manuale.

```yaml
type: custom:clima-smart-card
title: Climatizzazione sede
```

Le plance esistenti con `type: custom:clima-smart` continuano a funzionare. Per le nuove plance usa il nome completo.

## Utilizzo

Tutte le zone configurate appaiono automaticamente. Il quadrante mostra la temperatura e il punto bianco indica il setpoint. Ventola e flussi si animano quando il dispositivo comunica attività. I suggerimenti appaiono quando il modello ha dati sufficienti. Auto, Eco e Spegni chiedono conferma ed escludono le zone VMC, in sola lettura o non disponibili. Con la VMC attiva i pulsanti del setpoint agiscono tramite l'integrazione quando l'inoltro è abilitato.

Per nascondere eventuali termostati dall'elenco delle entità ancora da associare puoi usare la proprietà facoltativa `exclude`.

```yaml
type: custom:clima-smart-card
exclude:
  - climate.termostato_esempio
```

## Verifica

Esegui `node tests/card.test.cjs` per simulare sei zone. Il test grafico facoltativo `python tests/card_test.py` richiede Playwright e Chromium. La verifica su Home Assistant reale resta da effettuare.
