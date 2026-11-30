# Palma Motel — l'appli

Arrivée au bord de la piscine du motel, la nuit. On allume **Palma Motel Radio**, on touche les objets :
la radio, la clé de chambre (liste d'attente), la carte postale (newsletter *Late Check-out*),
la réception (boutique / compte à rebours du drop), la porte de la chambre 07 (l'univers).

En ligne : https://palmamotel-studio.github.io/palmamotel-studio/app/

## Tout changer soi-même : le mode décor
Bouton ✎ en haut à droite → connexion (même compte que le studio de mock-ups).
- toucher un objet pour le sélectionner, le glisser pour le déplacer, poignée rose = taille, poignée blanche = rotation ;
- positions séparées **Téléphone** / **Grand écran** ;
- Élément : texte, police, couleur, image (importée ou banque d'images), action au toucher, opacité, plan, dupliquer, supprimer ;
- Ambiances : couleurs du ciel et de l'eau pour Apéro / Minuit / Beach club et leur heure de début ;
- Textes, Polices (Google ou vos fichiers .otf/.ttf/.woff2), Radio (vos morceaux par programme) ;
- ↶ ↷ pour annuler, **Publier** pour mettre à jour l'appli de tout le monde, sans repasser par les stores.

Installation de la base : coller `../supabase/app.sql` une fois dans Supabase > SQL Editor.

## En faire une vraie appli iPhone / Android
Le même code est empaqueté avec Capacitor (`com.palmamotel.app`) :
```
npm install @capacitor/ios @capacitor/android
npm run build && npx cap add ios && npx cap add android && npx cap sync
```
Il faut un compte Apple Developer (99 $/an) et Google Play (25 $ une fois), puis un Mac avec Xcode
ou un service de compilation en ligne (Codemagic, Ionic Appflow).

## Musique
La démo de la radio est synthétisée en direct (aucun droit). Pour la vraie radio : morceaux dont
Palma Motel détient les droits (commande à des DJ, bibliothèque sous licence commerciale), jamais
de titres du commerce sans accord SACEM/SPRE.

## Banque d'images
`public/banque` : photos de John Margolies, Library of Congress, domaine public (voir `credits.json`).
