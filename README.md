# Clima Smart Card

Scheda Lovelace per [Clima Smart](https://github.com/post43/ha-clima-smart) dalla 0.4.0. Si aggiorna separatamente dall'integrazione. La regolazione, l'apprendimento e la priorità VMC rimangono nel componente Home Assistant.

## Energy Manager · Clima Smart 1.0.0 e Card 1.8.0

Dopo l’aggiornamento la coda avanzata è disattivata. In **Impostazioni → Dispositivi e servizi → Clima Smart → Configura** abilita Energy Manager per ciascuna zona da includere, compresa quella coordinata con la VMC. Mantieni attivi i comandi locali per le zone gestite. Puoi escludere una zona togliendo la spunta. Le regole di potenza già configurate rimangono valide.

- **Coda**. Fra le richieste automatiche compatibili viene autorizzato un solo avvio per volta. VMC Smart ha precedenza. Seguono le priorità numeriche (1 è la massima) e, a parità, la distanza dalla temperatura desiderata. I dual devono avere lo stesso gruppo, i mono il campo vuoto. La VMC conserva il controllo esclusivo finché non lo rilascia.
- **Intervallo**. Sono previsti 60 secondi fra le partenze, regolabili da 30 a 600. Vale l’intervallo più lungo delle zone partecipanti. Anche un passaggio da spento ad acceso rilevato sul dispositivo fa ripartire l’attesa. I comandi diretti di avvio rispettano potenza e intervallo. Gli arresti espliciti restano immediati.
- **Senza misuratore**. Lascia limite e margine a zero per usare solo la coda. Per gestire i watt associa lo stesso sensore della potenza totale in W o kW, limite e margine a ogni zona del sito. Indica per ciascuno split la potenza elettrica prevista, evitando di duplicare il consumo del dual. Con limiti diversi si usano il limite più basso e il margine più alto per quel contatore.
- **Disponibilità**. Dal limite si sottraggono potenza misurata, margine e potenza prenotata dagli avvii. La prenotazione dura fino a una lettura riportata almeno 15 secondi dopo la partenza, per un massimo di 180 secondi. Se il limite è configurato ma il dato manca o è fermo da oltre cinque minuti, gli avvii gestiti da spento vengono rinviati. La frequenza e l’attendibilità del sensore influiscono sul risultato.
- **Riduzione carico**. Sopra il limite si richiede l’arresto delle zone automatiche locali meno prioritarie, rispettando i tempi di protezione. Dopo l’arresto per eccesso si attende almeno cinque minuti per riavviare la zona. La VMC riceve indicazioni per rinviare nuovi avvii. Clima Smart non forza lo spegnimento dell’ambulatorio controllato dalla VMC.
- **Card**. Apri Energy Manager sotto il riepilogo della sede per vedere le zone partecipanti, la coda e il motivo delle attese. Il controllo è software, non garantisce un tetto istantaneo e non governa i comandi esterni delle app dei produttori.

## Gemello termico · Clima Smart 0.9.0 e Card 1.7.0

Apri **Gemello termico** sulla scheda di un ambiente. Il modello elabora dati locali ed è attivo per impostazione predefinita. Puoi disattivarlo in Configura per la singola zona. Non invia comandi, non modifica l’anticipo esistente e non richiede chiamate meteo aggiuntive.

- La stima a 30 e 60 minuti simula lo split spento. Utilizza la mediana delle variazioni in intervalli simili fra gli ultimi 48 periodi di mezz’ora, con almeno tre esempi. Con meteo disponibile può usare anche la dispersione appresa. Configura facoltativamente una sonda in °C di una stanza adiacente per confrontare condizioni simili. Il gruppo dual indica la macchina condivisa, non la vicinanza fisica.
- L’errore medio assoluto confronta le previsioni a 30 minuti con le temperature successive, solo a split rimasto spento. Appare da tre verifiche, sulle ultime 24. Le osservazioni interrotte, le finestre aperte rilevate e le variazioni superiori a 3 °C in mezz’ora interrompono la verifica. La proiezione a 60 minuti è meno certa.
- Caldo e freddo usano separatamente le velocità mediane già apprese. Con un misuratore di potenza dedicato al singolo split si può leggere anche la variazione osservata per kWh durante intervalli di 15 minuti. Il dato dipende dal locale e dalle condizioni di utilizzo e non misura il COP.
- Se il prossimo ingresso in fascia è entro un’ora e sono disponibili programma, anticipo abilitato, modello e condizioni di presenza, la card può mostrare un avvio teorico per raggiungere il comfort. Si tratta di una simulazione. La regolazione effettiva continua a rispettare VMC Smart, modalità, potenza, priorità e protezioni.
- Disattivando il gemello si sospendono le nuove osservazioni dedicate e si nasconde il pannello. Gli aggregati restano nella memoria locale persistente di Clima Smart. La diagnostica volatile resta separata e opzionale.

## Diagnostica della sede

Clima Smart 0.8.0 raccoglie gli eventi in RAM. In Clima Smart Card 1.6.0 apri **Diagnostica** in alto con un account amministratore e attiva **Diagnostica sede**. Il comando è generale e parte spento a ogni riavvio. Chiudendo il pannello interrompi la visualizzazione in diretta. Portando l’interruttore su OFF, dopo conferma, interrompi la raccolta e cancelli gli eventi di tutte le zone. Anche il riavvio e la rimozione dell’ultima zona svuotano lo storico.

Il registro conserva gli ultimi 200 eventi complessivi, con i più recenti in alto. Mostra le richieste di comando locali e, con VMC Smart 3.15.0, quelle della VMC. Separa i tentativi dai cambi di stato osservati. Riporta le variazioni di modalità, obiettivo, temperatura, attività e stato della regolazione. Usa le entità disponibili per potenza, energia, compressore e dati TCL del dispositivo. Nessun sondaggio cloud aggiuntivo. Uno stato riportato dal cloud non dimostra l’avvio fisico del compressore.

Le segnalazioni evidenziano passaggi da spento ad acceso nello stesso gruppo entro 5 secondi, oppure tre avvii a intervalli simili da 5 minuti a 2 ore con tolleranza di 60 secondi. Sono indizi e non modificano la regolazione. L’orario è quello del browser.

## Termostato per ambiente · Clima Smart 0.7.0 e Card 1.5.0

Nella scheda della zona apri **Termostato**. Imposta i limiti prima di scegliere la regolazione. Tocca i gradi per aprire il controllo di Home Assistant. Serve una zona locale abilitata. Con VMC Smart al comando usa la card VMC. Quando rilasci esplicitamente lo split dalla VMC, Clima Smart riprende la propria configurazione.

- **Standard** conserva le regole precedenti e disattiva il nuovo termostato.
- **Termostato stagionale** usa il limite pertinente alla stagione.
- **Auto caldo/freddo** sceglie in base alla temperatura. Con limiti 21–26 °C e isteresi 0,5 °C avvia a 20,5 °C o meno oppure a 26,5 °C o più. Si ferma al rientro a 21 o 26 °C. Prima di invertire il ciclo attende almeno dieci minuti dallo spegnimento osservato. Auto split resta il comando nativo del dispositivo.

Con i due termostati, nei profili Automatica e Programmata con orario collegato, fuori fascia valgono le soglie ridotte (inizialmente 19–29 °C, estese se necessario). Lo split può quindi accendersi anche fuori orario. La presenza, le finestre, le protezioni di potenza e l’anticipo appreso continuano a intervenire. Il profilo Eco amplia di 2 °C per lato i limiti ordinari. I comandi espliciti, Manuale e Spento hanno precedenza. Nei profili termostatici i tasti + e − modificano il limite indicato, anche dopo un riavvio.

Assegna lo stesso gruppo alle unità dello stesso dual e lascia vuoto il gruppo dei mono. Un secondo split in modalità incompatibile blocca l’avvio. Se il gruppo ha una sola zona, i nuovi termostati attendono la configurazione della seconda. Mantieni attiva la zona Clima Smart collegata alla VMC per il coordinamento.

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

## 1.9.0 · Comfort e abitudini

Con Clima Smart 1.1.0 espandi **Comfort e abitudini** nella zona. Trovi Humidex, frequenza delle presenze osservate e stato dell'apprendimento delle temperature. Configura le funzioni nelle opzioni della singola zona in Home Assistant. Il pannello è informativo. **Applica abitudine** resta un comando esplicito nelle zone gestite localmente.


## Opzioni split per profilo · 1.10.0

Con Clima Smart 1.2.0 e Clima Smart Card 1.10.0 apri la zona e scegli **Opzioni split per profilo** come amministratore. Ogni split ha impostazioni proprie per Automatica, Programmata, Presenza, Comfort, Eco, Boost, Caldo e Freddo. La scelta del profilo in questa finestra serve solo per modificarlo.

Ventola, alette verticali e orizzontali, preset e opzioni come Health dipendono dalle entità disponibili in Home Assistant per quel dispositivo. **Non modificare** lascia il valore attuale, anche se proviene dal profilo precedente. Evita preset che cambiano la temperatura se vuoi preservare il setpoint.

Il salvataggio non invia comandi diretti. Durante la regolazione in caldo o freddo, il gestore attivo invia al massimo una modifica per ciclo dopo la stabilizzazione del setpoint. Le impostazioni già inviate non vengono forzate a ogni lettura. VMC Smart mantiene la priorità quando controlla lo split. Nessun aggiornamento del firmware è richiesto.
