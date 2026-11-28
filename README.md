# 🎵 Bitarte Katea

Bitarteen joko musikala, taldean jokatzeko. HTML + CSS + JavaScript hutsa: ez du ezer instalatu behar, ez build pausorik.

## Fitxategiak

| Fitxategia | Zertarako |
|---|---|
| `index.html` | Orriaren egitura (konfigurazioa, jokoa, amaiera) |
| `style.css` | Itxura |
| `logic.js` | Logika musikala: notak, bitarteak, aukeraketa (matrize estokastikoa) eta puntuazioa |
| `app.js` | Jokoaren fluxua, erlojuak, markagailua, teklatua |
| `netlify.toml` | Netlifyren konfigurazioa |

## Nola jokatzen da

1. Sartu partaideen izenak (komaz bereizita ere bai: `Ane, Jon, Miren`). Zerrendako ordena = txanden ordena.
2. Aukeratu iraupena, erantzuteko denbora, hasierako nota eta bitarteak (bakoitzaren puntu maximoarekin).
3. **Hasi jokoa**. Partaideak abiapuntuko nota + bitartea + norabidea ikusten ditu eta emaitza esaten du.
4. Irakasleak: **O** = ondo, **G** = gaizki. Bestelakoak: **P** / zuriunea = pausa, **Z** = azken erabakia desegin.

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
- Lehenetsitako maximoak (konfigurazioan alda daitezke): 2M 50 · 2m 60 · 3M 60 · 3m 65 · 4J 65 · 5J 65 · 6M 75 · 6m 80 · 7m 80 · 4A 90 · 5d 90 · 7M 90.

### Bitarteen banaketa (matrize estokastikoa)

Galdera bakoitza ausaz aukeratzen da, pisu hauekin (`logic.js` → `chooseQuestion`):

```
pisua(bitartea, norabidea) =
    P[aurreko_bitartea][bitartea]                       ← Markov trantsizio-matrizea
  × exp(-3   · (partaideak bitarte hori izan duen aldiz − minimoa))
  × exp(-1,2 · (norabide hori izan duen aldiz − minimoa))
```

- `P` matrize estokastikoa da (errenkada bakoitzak 1 batzen du): bitarte bera jarraian errepikatzea (×0,1) eta oso antzekoak (3m→3M, 4A→5d: ×0,5) zigortzen ditu.
- Beste bi faktoreek partaide bakoitzari bitarte eta norabide guztiak orekatuta egokitzen dizkiote. Horrela ez zaio bati dena 2.ak egokitzen eta besteari 7.ak.
- Emaitzan alterazio bikoitza dakarten aukerak baztertu egiten dira.

Amaierako pantailan **Bitarteen banaketa** taulak partaide bakoitzari zer egokitu zaion erakusten du.

## Ordenagailuan probatu

Ireki `index.html` nabigatzailean, edo VS Codeko **Live Server** luzapenarekin.

## Deploy: VS Code → GitHub → Netlify

**Lehen aldiz:**

1. Deskonprimatu karpeta eta ireki VS Coden (*File → Open Folder*).
2. *Source Control* panelean (Ctrl+Shift+G) → **Publish to GitHub** → aukeratu *public* edo *private*. VS Codek repoa sortu eta lehen commit-a igotzen du.
   Terminaletik nahiago baduzu:
   ```bash
   git init
   git add .
   git commit -m "Bitarte Katea: lehen bertsioa"
   git branch -M main
   git remote add origin https://github.com/ZURE-ERABILTZAILEA/bitarte-katea.git
   git push -u origin main
   ```
3. [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project → GitHub** → aukeratu repoa.
   *Build command* hutsik eta *Publish directory* `.` (`netlify.toml`-ek berak jartzen ditu) → **Deploy**.

**Hortik aurrera:** VS Coden aldaketak egin → *Commit* → *Sync/Push*. Netlifyk minutu batean argitaratzen du bertsio berria.

## Oharrak

- Konfigurazioa eta izenak nabigatzailean gordetzen dira (`localStorage`), hurrengo saiorako.
- Jokoan zehar pantaila piztuta mantentzen saiatzen da (Wake Lock, nabigatzaileak onartzen badu).
- Soinua aktibatuta badago, asmatu ondoren bi notak entzuten dira.
# interbaloenkatea
