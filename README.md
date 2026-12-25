# Power House Gym

A website for a gym in Lahore: services, a class timetable, memberships and a member area where you book classes and keep your lifts. The gym, its coaches and its prices are invented.

**Live:** https://power-house-gym-wahib.vercel.app

Open the member area with the sample member, or create an account.

## What it does

- **Timetable.** Shows the next seven days. Members book a place and can cancel until the class starts. A class has 8 to 16 places, and two people can never get the same one.
- **Memberships.** Every plan is a loaded barbell. Move the slider to how often you come, and each plan shows what one visit costs.
- **Member area.** Your plan, your bookings and your lifts, with an estimate of the most you can lift once.
- **What goes on the bar?** Type a weight and see which plates go on each side.

Nobody pays online. A plan is reserved on the site and paid at the desk.

## How it is made

Plain HTML, CSS and JavaScript. `build.mjs` turns the content into finished pages, so they show up without waiting for scripts. Accounts and bookings are in Firebase, and `database.rules.json` decides who may read and write what.

The pictures are 3D models made with code in Blender. The scripts are in `3d/`.

## Run it

You need Node 22 or newer.

```bash
npm install
npm run dev
```

To use your own Firebase project, turn on Email/Password login, create a Realtime Database, put your config in `src/js/online.js` and publish `database.rules.json`.

```
build.mjs       makes the pages
src/
  data.js       services, classes, coaches, plans
  pages.mjs     the HTML of every page
  style.css
  js/           timetable, memberships, accounts, bookings
3d/             the Blender scenes
public/         pictures and the font
```
