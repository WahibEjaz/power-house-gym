# Power House Gym

The website and the front desk of a gym in one. Members reserve a membership, book classes and keep their lifts. The team takes payments, sees who comes to which class, and changes everything on the website without touching the code.

**Live:** https://power-house-gym-wahib.vercel.app

The login page has a demo account for a member and for an owner. It is saved in your own browser and never touches the real gym.

## What it does

**For members**
- Choose a membership and reserve it. The time starts when the desk has taken the payment.
- Book classes for the next seven days and cancel until they start. A class never has more people than places.
- Keep a list of lifts, see payments, change details, or leave and delete everything.

**For the team, on the Front desk page**
- **Today:** who has to pay, whose membership ends this week, and who is in every class.
- **Members:** search, add someone who walks in, take a payment, add days for a pause.
- **Payments:** every payment by month and by way of paying, and a download for Excel.
- **Timetable, Website and Team** are for the owner: classes, prices, coaches, services, opening hours, and who works at the desk.

Nobody pays online. The site keeps a record of what was paid at the desk.

## Set it up for a real gym

You need Node 22 or newer, and a free Firebase project.

1. In Firebase, turn on login with email and password, and create a Realtime Database.
2. Put your config in `src/js/online.js` and the database address in `src/js/address.js`.
3. Publish `database.rules.json` as the database rules.
4. Create an account on the site and open `/desk/`. It shows your account id. In the database, add `gym / staff / <your id>` with `name` and `role: "owner"`. From then on you add people on the Team page.
5. Fill in the Website page. Until then the footer says that the prices are examples.
6. In `src/config.js`, change `DEMO` to `false`. The demo account is gone.

```bash
npm install
npm run dev
```

## How it is made

Plain HTML, CSS and JavaScript. `build.mjs` writes finished pages, so they show up before any script loads. When the owner changes something, the browser gets the new text and shows it at once, and the next build has it too.

```
build.mjs       makes the pages
src/
  config.js     the demo switch
  content.js    what the site says before the owner has filled it in
  views.js      the inside of every page
  js/desk.js    the front desk
  js/website.js where the owner changes the website
  js/account.js the member area
3d/             the pictures, made with code in Blender
```

The rules in `database.rules.json` check every change again. A member cannot give himself time, take two places in a class, or read about other members. The desk cannot remove payments, and only the owner can change the site.
