## Live Demo

Check out the live version of my portfolio here: [Shad Abdullah Portfolio](https://excavitor.github.io/Portfolio/)

# Personal Portfolio Website

![Portfolio Preview](./images/portfolio_preview.png)

## Overview

This is the personal portfolio of **Shad Abdullah**, a Backend Engineer at Brainicon Technology and a Computer Science and Engineering graduate from North South University. It showcases my backend engineering work (Django, Django REST Framework, PostgreSQL, Docker, multi-tenant SaaS), my background in data analytics and machine learning, and my published IEEE research.

The website has a clean, minimalist black-and-white design with smooth animations and interactive elements.

## Highlights

- **Backend Engineer, Brainicon Technology** (Apr 2025 – Present): scalable REST APIs and multi-tenant SaaS products with Django, DRF and PostgreSQL
- **Agami EMS**: a multi-tenant education management SaaS built with django-tenants, JWT authentication, Google OAuth and Docker
- **IEEE publication**: [Identifying Threats on Social Media to Spot Offensive Behavior](https://ieeexplore.ieee.org/document/10705230), fine-tuning transformer models on 44,000 Bangla social-media comments
- **Data Analytics Intern, eSystems Research and Development Lab** (Sep 2023 – Dec 2023)

## Features

- **Day / Night Theme**: Picks light or dark from the real sunrise and sunset at the visitor's location (estimated from their time zone, no permission prompt), greets them with an iPhone-style notification ("It's night in Dhaka"), and switches by itself at sunrise/sunset while the page is open. The toggle in the navigation bar overrides it for the rest of the visit
- **View as API**: The `GET /api/shad-abdullah` chip in the hero shows the whole portfolio as a JSON API response (built from the page itself, Django REST Framework-style `count`/`results` lists, linked endpoints, copy button)
- **Agami EMS Request Flow**: An animated diagram in the Agami EMS card that follows one request through Gunicorn, tenant routing, JWT auth and the REST API into that institution's own PostgreSQL schema (pausable; runs only while on screen)
- **Command Menu**: Press `/` or `Ctrl+K` (or tap "Commands" in the footer) for a terminal-style menu: `about`, `projects`, `api`, `cv`, `email`, `theme`, `print` and more
- **Copy Email**: Tapping the email address in the Contact section copies it and confirms with a notification
- **Print-ready CV**: Printing the page (`Ctrl+P` or the `print` command) produces a clean black-and-white CV
- **Link Preview Card**: Sharing the site on LinkedIn, WhatsApp, Slack or X shows a designed preview image (`images/og-card.jpg`)
- **Custom 404 Page**: Missing pages answer like an API: `404 Not Found` with `{"detail": "Not found."}`
- **Responsive Design**: Fully responsive layout that works on all devices from mobile to desktop, including phones in landscape
- **Particle.js Background**: Interactive particle animation in the hero section that reacts to the mouse
- **Smooth Scroll**: Smooth scrolling between sections with an active-section indicator in the navigation
- **Form Validation**: Contact form with validation and submission feedback
- **Modal Feedback**: Interactive modal for contact form submission status
- **Animated Elements**: Subtle animations for improved user engagement
- **Visit Counter**: Total page-visit count in the footer via [Abacus](https://abacus.jasoncameron.dev) (every page load counts; local previews and `?owner` excluded)
- **Accessibility**: Keyboard focus styles, labelled form fields and reduced-motion support

## Sections

1. **Home**: Introduction with animated name reveal
2. **About**: Personal background and education
3. **Skills**: Languages, backend, databases, DevOps & tools, ML & data, web, and more
4. **Publication**: Featured IEEE publication
5. **Projects**: Agami EMS, Medical Insurance Cost Prediction, Investor Finder, and the NLP research project
6. **Experience**: Backend Engineer role and data analytics internship
7. **Contact**: Contact form and direct contact information

## Technologies Used

- HTML5
- CSS3 (with custom variables and animations)
- JavaScript (vanilla)
- Particles.js for background animation (bundled locally in `vendor/`)
- Manrope font (self-hosted in `assets/fonts/`)
- Font Awesome Free icons, inlined as an SVG sprite (no icon font download)
- FormSubmit for form handling

## Running Locally

No build step is needed. Open `index.html` in a browser, or serve the folder with a local server such as the VS Code Live Server extension.

## Browser Compatibility

Tested and working on:
- Chrome
- Edge

## Credits

- Particles.js for the interactive background
- Manrope (Google Fonts, SIL Open Font License)
- Font Awesome Free for the icons (CC BY 4.0)
- FormSubmit for handling form submissions

Last updated: 2026-10-24 19:00
