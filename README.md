# Clima Smart Card

Scheda Lovelace per [Clima Smart](https://github.com/post43/ha-clima-smart) dalla 0.4.0. Si aggiorna separatamente dall'integrazione. La regolazione, l'apprendimento e la priorità VMC rimangono nel componente Home Assistant.

## Modalità reale e comandi · 1.4.0

Il badge mostra lo stato dell’entità climate. Se manca hvac_action, la ventola ruota anche quando la stima indica mantenimento o attesa. Il movimento lento indica solo che lo split è acceso. Se lo split comunica direttamente il riposo, la ventola si ferma. Disattiva **Mostra attività stimata** nell’editor o imposta `show_estimate: false` per vedere solo le informazioni dichiarate. Il setpoint dello split è distinto dall’obiettivo locale.

Aggiorna anche Clima Smart alla 0.6.2. Caldo e Freddo inviano subito la modalità e mantengono il profilo termostatico. Auto split, Ventilazione e Deumidifica passano al profilo Manuale. Automatica è il programma di Clima Smart. Le temperature inviate con + e − sono immediate a split acceso nelle modalità compatibili, salvo priorità VMC e blocchi di zona.

## Attività per zona · 1.3.0

Con Clima Smart 0.6.0 tocca la riga di attività per leggere il motivo, il setpoint effettivo, la tendenza e la potenza dedicata se disponibili. Le stime sono indicate esplicitamente. La priorità va allo stato dichiarato dallo split. Con le versioni precedenti la card usa una stima semplificata basata sullo scarto dal setpoint. Con la 1.4.0, se manca il segnale di attività, le animazioni seguono lo stato acceso dello split. Il compressore richiede un sensore dedicato.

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

## Tema e movimento · 1.1.0

Nella plancia apri **Modifica scheda**. Scegli **Automatico**, **Scuro** o **Chiaro** nel campo Tema e imposta **Anima ventole e flussi**. Salva per applicare le preferenze a quella scheda. Automatico segue Home Assistant e, in assenza del dato, il tema del dispositivo.

```yaml
type: custom:clima-smart-card
title: Climatizzazione sede
theme: auto
animate: true
```

Per forzare un tema usa `light` o `dark`. Per disattivare il movimento imposta `animate: false`. Dopo l'aggiornamento HACS ricarica la pagina e controlla che non sia ancora caricata anche la risorsa della vecchia integrazione.

## Utilizzo

Tutte le zone configurate appaiono automaticamente. Il quadrante mostra la temperatura e il punto bianco indica il setpoint. Le ventole e i flussi si animano durante l’attività, con un ritmo più lento quando è stimata. Con riposo dichiarato, da spento o se non disponibile, la zona resta ferma. La preferenza di sistema per il movimento ridotto prevale. I suggerimenti appaiono quando il modello ha dati sufficienti. Auto, Eco e Spegni chiedono conferma ed escludono le zone VMC, in sola lettura o non disponibili. Con la VMC attiva i pulsanti del setpoint agiscono tramite l'integrazione quando l'inoltro è abilitato.

Per nascondere eventuali termostati dall'elenco delle entità ancora da associare puoi usare la proprietà facoltativa `exclude`.

```yaml
type: custom:clima-smart-card
exclude:
  - climate.termostato_esempio
```

## Verifica

Esegui `node tests/card.test.cjs` e `node tests/theme.test.cjs` per simulare sei zone. Il test grafico facoltativo `python tests/card_test.py` richiede Playwright e Chromium. La verifica su Home Assistant reale resta da effettuare.

## Telemetria · 1.2.0
Con Clima Smart 0.5.0 la card visualizza anche la temperatura esterna, la previsione oraria e la variazione passiva stimata in °C/h, se disponibili. La velocità grafica segue il livello impostato da Mute a Strong, senza pretendere di misurare i giri reali. Con Auto la velocità è indicativa. Il dato del compressore richiede un sensore binario dedicato associato nelle opzioni della zona. In assenza del sensore compare «n.d.» anche quando è noto lo stato di riscaldamento. La voce «Senza gruppo» indica che non è stato registrato un gruppo esterno.

## 1.3.1 · Conferma dei comandi
Aggiorna anche Clima Smart alla 0.6.1. La modalità in alto è quella dello split. Il selettore modifica il profilo di regolazione. Se lo split resta acceso dopo la richiesta di arresto, la scheda evidenzia lo stato e permette di riprovare. Il regolatore attende 30 secondi prima di ripetere una richiesta non confermata. I cambi di modalità e i riavvii possono mostrare il tempo residuo in minuti e secondi.
