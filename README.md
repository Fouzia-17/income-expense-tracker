# 💰 Income & Expense Tracker

A responsive, browser-based income and expense tracker built with **HTML, CSS and vanilla JavaScript only**.
Record money coming in and going out and see your balance update instantly.

🔗 **Live demo:** `PASTE-YOUR-LIVE-LINK-HERE`

## Screenshots

| Desktop | Tablet | Mobile |
| --- | --- | --- |
| ![Desktop](screenshots/desktop.png) | ![Tablet](screenshots/tablet.png) | ![Mobile](screenshots/mobile.png) |

## Features

**Core**
- Add a transaction (description, amount, type, category, date)
- Summary cards: Total Income, Total Expenses, Balance (update instantly)
- Transaction list with income (green) and expenses (red) visually distinct
- Delete a transaction (summary updates automatically)
- Form validation with clear error messages (no empty fields, amount must be positive)
- Friendly empty state
- Data saved in `localStorage` so it survives a refresh
- Filter by type (All / Income / Expense) and **edit** existing transactions

**Bonus**
- 🌙 Dark / light mode (remembers your choice)
- 📊 Category-wise spending summary with CSS bars
- ⬇ Export transactions as CSV

## Responsive design
Uses CSS Grid and Flexbox with three breakpoints: desktop (>900px), tablet (≤900px) and mobile (≤600px).

## Tech stack
HTML5 (semantic tags, labelled inputs) · CSS3 (Grid, Flexbox, variables, media queries) · JavaScript ES6+ (arrow functions, const/let, template literals, array methods, destructuring) · Git & GitHub

## Run locally
```bash
git clone <your-repo-url>
cd expense-tracker
# just open index.html in your browser (or use the VS Code "Live Server" extension)
```

## Project structure
```
index.html   - page structure
style.css    - styling and responsive layout
script.js    - app logic
```

## AI usage note
AI (Claude) was used to help generate the initial code structure and for debugging/explanations.
I reviewed the code and can explain how each part works (state handling, validation, rendering, localStorage, CSV export).
