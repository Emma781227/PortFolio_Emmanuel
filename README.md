# Portfolio - Engongomo Emmanuel

[![Astro](https://img.shields.io/badge/Astro-FF5D01?style=for-the-badge&logo=astro&logoColor=white)](https://astro.build/)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)

## 🌐 Portfolio en ligne

Découvrez mon portfolio sur : **[https://port-folio-emmanuel.vercel.app/](https://port-folio-emmanuel.vercel.app/)**

## 👋 À propos

Je suis **Engongomo Emmanuel**, apprenti en **Mastère Architecte Web (BAC+5)** à la Digital School of Paris – Institut F2I, spécialisé en développement full-stack, conception d'interfaces et solutions web performantes.

Ce dépôt contient le code source de mon portfolio personnel.

## 🛠️ Technologies

- **Astro** – génération du site statique
- **TypeScript** – JavaScript typé
- **Tailwind CSS** – styles utilitaires
- **EmailJS** – formulaire de contact

## 🚀 Lancer le projet

```bash
npm install
npm run dev      # site en local sur http://localhost:4321
npm run build    # génère le site dans dist/
npm run preview  # prévisualise le build
```

## 🗂️ Gérer les projets (dashboard admin)

Les projets affichés sur le portfolio sont stockés dans `src/data/projects.json`.
Un dashboard local permet de les ajouter et de les modifier sans toucher au code :

```bash
npm run admin    # puis ouvrir http://localhost:4322
```

- Ajouter, modifier, dupliquer, supprimer et réordonner les projets
- Téléverser les images et captures d'écran (enregistrées dans `public/projects/`)
- **Enregistrer** (Ctrl+S) écrit les modifications dans `projects.json`
- **Publier en ligne** crée un commit avec uniquement les projets et les images, puis fait un `git push` ; l'hébergeur redéploie le site automatiquement

Le dashboard fonctionne uniquement en local : il n'est pas inclus dans le site publié.

## 📁 Structure

```
admin/               Dashboard local (serveur Node + interface)
public/              Fichiers statiques (CV, images des projets)
src/components/      Sections de la page (Hero, About, Experience, Projects, Skills, Contact…)
src/data/            Données des projets et icônes des technologies
src/layouts/         Mise en page commune (head, SEO, animations)
src/pages/           Page d'accueil et pages de détail des projets
```

## 📞 Contact

- **Email** : [engongomo.emma27@gmail.com](mailto:engongomo.emma27@gmail.com)
- **LinkedIn** : [Engongomo Emmanuel](https://www.linkedin.com/in/engongomo-emmanuel/)
- **GitHub** : [Emma781227](https://github.com/Emma781227)

---

*Développé par Engongomo Emmanuel*
