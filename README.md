

# VHCCount

**VHCCount** je webová aplikace pro sledování počtu odeslaných video kontrol (VHC) během měsíce.  
Umožňuje zaznamenat, zda byla kontrola s nabídkou nebo bez ní, a porovnávat aktuální výkon s měsíčním cílem pomocí tabulky, grafu a výpočtu aktuálního trendu.

---

## ✨ Funkce

- Záznam VHC (s/bez nabídky) jedním kliknutím
- Tabulka s denními záznamy podle uživatele
- Graf denního vývoje s barvami uživatelů
- Výpočet rozdílu oproti plánu a predikce vývoje
- Výstup: „jste pod/nad plánem“, „zbývá XX VHC“ atd.
- Ukládání jména uživatele do localStorage
- Přihlášení do aplikace přes API před zpřístupněním VHCCountu

---

## 🔧 Použité technologie

- HTML, CSS (Bootstrap)
- JavaScript (modulová struktura, bez frameworku)
- Chart.js pro graf
- Google Sheets API přes Google Apps Script
- Architektura **MVC (Model–View–Controller)**

---

## 🚀 Spuštění aplikace

Frontend aplikace je statický (HTML, CSS, JS), ale komunikuje s Google Apps Script
a s přihlašovacím API. Pro lokální spuštění použij Vite, který zároveň předává
požadavky na `/rpc` přihlašovacímu API:

```sh
npm install
npm run dev
```

Otevři `http://localhost:5173`. Proxy `/rpc` míří na
`https://fordmaier-prod.fordmaier.cz`, stejně jako v projektu CarLog.

## 🔐 Přihlášení do aplikace

Při otevření aplikace se zobrazí přihlášení přes `edms.login`. Session se ukládá
pouze do `sessionStorage` a při obnovení stránky se ověřuje přes
`edms.load_session`. Přihlášení slouží pouze jako vstup do aplikace; nemění
zpracování ani ukládání VHC dat přes Google Apps Script.

Vite proxy `/rpc` slouží pro lokální vývoj. Produkční server musí zpřístupnit
stejný endpoint přes bezpečné proxy připojení (HTTPS).

---

## 🖥️ Backend

Pro správné fungování je potřeba nasadit backend jako Web App (Google Apps Script).  
Podrobnosti najdeš v [backend/README.md](./backend/README.md)

---

## 🖼️ Ukázky

### Původní systém
Papírový systém používaný dříve pro sledování VHC:

![Původní papírový systém](./screenshots/vhc-original-paper.jpeg)

---

### Výsledná aplikace
Digitální verze s přehledem, statistikami a predikcí:

![VHCCount aplikace](./screenshots/vhc-digital-app.jpeg)

---

## 📄 Licence

Projekt je otevřený pro studijní a demonstrační účely.  
Autor: [Miki Gerlašinský]