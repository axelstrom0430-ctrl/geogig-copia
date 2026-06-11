# ⚓ SeaLog – Digital servicebok för båtar med NFC

SeaLog är en komplett webbapp (frontend + backend) för servicehistorik för
inom- och utombordsbåtar. En NFC-tagg fästs på båten – skannar man taggen
öppnas båtens digitala servicebok i mobilen.

## Funktioner

- **NFC-tagg per båt** – varje båt får ett unikt tag-ID och en URL
  (`/b/<tagId>`). Taggen kan skrivas direkt från webbläsaren via Web NFC
  (Chrome på Android). QR-kod genereras automatiskt som alternativ.
- **Båtägare** – registrerar båtar och lägger till egna noteringar (märks
  som overifierade ägarnoteringar).
- **Auktoriserade marinor/verkstäder** – ansöker om konto, godkänns av
  admin och får en **unik krypterad nyckel** (visas bara en gång, lagras
  endast hashad). Deras serviceposter signeras automatiskt med HMAC-SHA256
  och märks "Verifierad service".
- **Manipuleringssäker historik** – varje post länkas till den föregående i
  en SHA-256-hashkedja och databasen har triggers som blockerar UPDATE/DELETE.
  Historiken kan aldrig ändras eller backas; rättelser görs som nya poster.
- **Verifiering för försäkringsbolag** – sidan `/verifiera` räknar om hela
  kedjan och kontrollerar alla signaturer, och svarar antingen
  "Historiken är intakt och ej manipulerad" eller varnar med detaljer.

## Kom igång

```bash
npm install
npm run seed     # skapar demodata
npm run dev      # http://localhost:3000
```

### Demokonton (från seed)

| Roll | Inloggning |
|---|---|
| Båtägare | `demo@sealog.se` / `sealogdemo` |
| Företag | nyckel `slk_demo0000000000000000000000000000000000000000` |
| Admin | lösenord `admin123` (ändra med env `SEALOG_ADMIN_PASSWORD`) |
| Demobåt | öppna `/b/demo1234` (simulerar NFC-skanning) |

## Teknik

- **Next.js 14** (App Router) + TypeScript + Tailwind CSS
- **SQLite** via better-sqlite3 (filen `data/sealog.db`, skapas automatiskt)
- Cookie-sessioner, bcrypt för lösenord
- Hash-kedja + HMAC-signaturer i `lib/chain.ts`

## Viktiga sidor

| URL | Beskrivning |
|---|---|
| `/` | Landningssida |
| `/b/<tagId>` | Publik servicebok – det NFC-taggen pekar på |
| `/mina-batar`, `/batar/<id>` | Ägarens båtar, QR-kod, NFC-skrivning |
| `/foretag`, `/foretag/panel` | Företagsansökan och servicepanel |
| `/verifiera` | Integritetskontroll för försäkringsbolag |
| `/admin` | Godkänn företag och generera nycklar |
