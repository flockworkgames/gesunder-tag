# Mein gesunder Tag

Kleine Android-App für tägliche Gewohnheiten.

- **Aussehen und Inhalt:** `app/src/main/assets/index.html`
- **Rezepte:** `app/src/main/assets/rezepte.js`
- **Handy-Funktionen** (Erinnerungen, Updates): `app/src/main/java/app/gesundertag/`

## Ein Update veröffentlichen

Änderung auf den Zweig `main` bringen, per `git push` oder direkt auf GitHub über den Stift.
GitHub baut die App und legt sie unter *Releases* ab. Der Text der Änderung (Commit)
erscheint in der App als „Neu: …“. Beim nächsten Start bietet die App das Update an.

## Signaturschlüssel

Der Ordner `signing/` liegt nur auf dem PC und gehört nie auf GitHub. Ohne ihn lassen sich
keine Updates mehr für die installierte App bauen, also bitte eine Sicherungskopie anlegen.
