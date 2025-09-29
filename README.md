# Spaghetti Oper Website

Eine statische Website für das Restaurant Spaghetti Oper mit Startseite, Speisekarte und Datenschutzhinweisen.

## Projektstruktur

```
Spaghetti Oper/
 assets/
   css/
     styles.css
   images/
     finalLogo.png
     dotimage.png
     image.png
     oper.jpg
     operLogo.png
     opernew.png
   js/
      script.js
 index.html
 speisekarte.html
 datenschutz.html
 README.md
```

## Lokale Entwicklung

- Öffne index.html im Browser.
- Assets (CSS/JS/Bilder) liegen unter ssets/.

## Deployment (GitHub Pages)

1. Repository nach GitHub pushen
2. In den Repo-Settings unter Pages  Deploy from a branch  Branch main, Folder /root auswählen
3. Nach wenigen Minuten ist die Seite unter https://<dein-user>.github.io/<repo-name>/ erreichbar

## Pflege

- Bilder in ssets/images/ ablegen
- Styles in ssets/css/styles.css`r
- JS in ssets/js/script.js`r

## Lizenz
## Serverless E-Mail (Vercel)

Dieses Projekt enthält Vercel Functions für E-Mails:

- POST /api/reservation → sendet neue Reservierungsanfragen an die Restaurantadresse
- POST /api/reply → sendet Antwort an den Gast (Bestätigung oder Stornierung)

Environment Variablen in Vercel setzen:

- SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
- TO_EMAIL (Empfänger im Restaurant)
- FROM_EMAIL (Absenderadresse)

Beispiel Request (Reply):

```
POST /api/reply
{
  "action": "reply",
  "reply": "confirm", // oder "cancel"
  "name": "Max Mustermann",
  "email": "gast@example.com",
  "phone": "+49 123 456",
  "date": "2025-05-01",
  "time": "19:00",
  "guests": "4",
  "message": "optional"
}
```

Nicht-öffentlich. Alle Rechte vorbehalten.
