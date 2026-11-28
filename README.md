# 🎵 Bitarte Katea · Cadena de Intervalos

Bitarteen joko musikala, taldean jokatzeko. Euskaraz eta gaztelaniaz (menuan **EUSK / CAST**).
HTML + CSS + JavaScript hutsa: ez du ezer instalatu behar, ez build pausorik.

## Fitxategiak

| Fitxategia | Zertarako |
|---|---|
| `index.html` | Orriaren egitura (menua, konfigurazioa, jokoa, amaiera) |
| `style.css` | Itxura (gai argi berdexka) |
| `i18n.js` | **Testu guztiak bi hizkuntzetan**, bitarteen izenak eta laburdurak barne. Hitz bat zuzentzeko, hemen. |
| `logic.js` | Logika musikala: notak, bitarteak, aukeraketa (matrize estokastikoa), puntuazioa eta soinuaren erregistroa |
| `app.js` | Jokoaren fluxua, erlojuak, markagailua, teklatua, soinua |
| `netlify.toml` | Netlifyren konfigurazioa |

## Bitarteak

| | EUSK | CAST |
|---|---|---|
| 2.a | 2M · 2m · 2G | 2M · 2m · 2aum |
| 3.a | 3M · 3m | 3M · 3m |
| 4.a | 4g · 4J · 4G | 4dim · 4J · 4aum |
| 5.a | 5g · 5J · 5G | 5dim · 5J · 5aum |
| 6.a | 6M · 6m · 6G | 6M · 6m · 6aum |
| 7.a | 7M · 7m · 7g | 7M · 7m · 7dim |

Laburdurak: **M** maiorra/mayor · **m** minorra/menor · **J** justua/justa · **G** gehitua / **aum** aumentada · **g** gutxitua / **dim** disminuida.
Izenak: biduna, hiruduna, lauduna, bostduna, seiduna, zazpiduna (adib. *Bidun maiorra*, *Laudun gehitua*).

## Nola jokatzen da

1. Sartu partaideen izenak (komaz bereizita ere bai: `Ane, Jon, Miren`). Zerrendako ordena = txanden ordena.
2. Aukeratu iraupena, erantzuteko denbora, hasierako nota eta bitarteak (bakoitzaren puntu maximoarekin).
3. **Hasi jokoa**. Partaideak abiapuntuko nota + bitartea + norabidea ikusten ditu eta emaitza esaten du.
4. Irakasleak: **O** = ondo, **G** = gaizki (gaztelaniaz **B** = bien, **M** = mal; lau teklek beti funtzionatzen dute).
   **P** / zuriunea = pausa, **Z** = azken erabakia desegin.

### Arauak

- **Asmatuz gero**, hurrengo partaidea nota berritik abiatzen da.
- **Huts eginez gero**, galdera bera hurrengo partaideari pasatzen zaio (errebotea). Partaide guztiek huts egiten badute, erantzuna erakusten da eta katea handik jarraitzen du.
- **Denbora amaitzean**, uneko erronda osatzen da (azken partaidearen txandara arte). Horrela denek txanda kopuru bera dute.
- Ez da inoiz **sostenido edo bemol bikoitzik** ateratzen. Aukeran, Mi♯, Si♯, Do♭ eta Fa♭ ere saihestu daitezke.

### Puntuazioa

- Hutsa: **0 puntu**.
- Asmatzea: **0–100** arteko zenbaki osoa:
  `puntuak = round(bitartearen_maximoa × [1,1 beherantz] × denbora_faktorea)`, gehienez 100.
- Denbora-faktorea: lehen 3 segundoetan 1; gero linealki jaisten da, eta "erantzuteko denbora" betetzean 0 da.
- Lehenetsitako maximoak `logic.js` fitxategiko `DEFS` taulan daude (4. zutabea). Konfigurazioan ere alda daitezke, eta **Puntu lehenetsiak** botoiak taulako balioetara itzultzen ditu:
  2M 50 · 2m 60 · 3M 60 · 3m 65 · 4J 65 · 5J 65 · 6M 75 · 6m 80 · 7m 80 · 4G 85 · 5g 85 · 2G 90 · 7M 90 · 4g 95 · 5G 95 · 6G 100 · 7g 100.

### Soinua

Asmatu ondoren (edo inork asmatu ez duenean) bi notak entzuten dira, **bitartearen norabidea errespetatuz**: Si♭-etik 7m beherantz → Do beherago entzuten da.
Erregistroa zentzuzkoa izan dadin (Fa3–Sol5), abiapuntuko nota oktaba bat igo edo jaitsi daiteke aurreko partaideak utzitakotik (`logic.js` → `fitRegister`).

### Bitarteen banaketa (matrize estokastikoa)

Galdera bakoitza ausaz aukeratzen da, pisu hauekin (`logic.js` → `chooseQuestion`):

```
pisua(bitartea, norabidea) =
    P[aurreko_bitartea][bitartea]                       ← Markov trantsizio-matrizea
  × exp(-3   · (partaideak bitarte hori izan duen aldiz − minimoa))
  × exp(-1,2 · (norabide hori izan duen aldiz − minimoa))
```

- `P` matrize estokastikoa da (errenkada bakoitzak 1 batzen du): bitarte bera jarraian errepikatzea (×0,1) eta oso antzekoak jarraian ateratzea (zenbaki bera 3M→3m, edo soinu bera 4G→5g: ×0,5) zigortzen ditu.
- Beste bi faktoreek partaide bakoitzari bitarte eta norabide guztiak orekatuta egokitzen dizkiote.
- Emaitzan alterazio bikoitza dakarten aukerak baztertu egiten dira.

Amaierako pantailan **Bitarteen banaketa** taulak partaide bakoitzari zer egokitu zaion erakusten du.

## Ordenagailuan probatu

Ireki `index.html` nabigatzailean, edo VS Codeko **Live Server** luzapenarekin.

## Deploy: VS Code → GitHub → Netlify

**Lehen aldiz:**

1. Deskonprimatu karpeta eta ireki VS Coden (*File → Open Folder*).
2. *Source Control* panelean (Ctrl+Shift+G) → **Publish to GitHub**.
   Terminaletik nahiago baduzu:
   ```bash
   git init
   git add .
   git commit -m "Bitarte Katea"
   git branch -M main
   git remote add origin https://github.com/ZURE-ERABILTZAILEA/bitarte-katea.git
   git push -u origin main
   ```
3. [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project → GitHub** → aukeratu repoa → **Deploy** (`netlify.toml`-ek dena konfiguratzen du).

**Hortik aurrera:** VS Coden aldaketak egin → *Commit* → *Sync/Push*. Netlifyk minutu batean argitaratzen du.

**Aurreko bertsioa jada GitHuben baduzu:** ordeztu karpetako fitxategiak zip honetakoekin (gehitu `i18n.js`), egin commit eta push.

## Oharrak

- Konfigurazioa, hizkuntza eta izenak nabigatzailean gordetzen dira (`localStorage`). Aurreko bertsioko izenak automatikoki berreskuratzen dira.
- Jokoan zehar pantaila piztuta mantentzen saiatzen da (Wake Lock, nabigatzaileak onartzen badu).
