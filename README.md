# JOOUST Campus Lost & Found

A client-side web application for the ICB 3215 group assignment (Group 5). It allows campus users to browse lost and found reports, search by category, and submit new reports.

## Features
- Home, Lost Items, Found Items and Report Item pages.
- Shared responsive navigation and external CSS.
- Sample item data loaded from `data/items.json` using `fetch()`.
- DOM rendering and search/category filtering.
- JavaScript form validation with clear messages.
- New reports saved in browser `localStorage`.
- Optional item photo upload with image preview; JPG, PNG and WEBP images up to 1 MB are accepted.

## How to run
Because the application loads JSON using `fetch()`, run it through a local web server instead of opening `index.html` directly.

### Option A: VS Code Live Server
1. Open this folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html`.
4. Choose **Open with Live Server**.

### Option B: Python
1. Open a terminal in this project folder.
2. Run `python -m http.server 8000`.
3. Open `http://localhost:8000` in your browser.

## Important notes
- Reports and uploaded photos are stored only in the browser and device where they are submitted. This demo has no shared server or database. Images are saved as data URLs in `localStorage`, so use small photos; browser storage limits still apply.
- The sample entries are demonstration data, not verified university reports.
- Use test contact details in demonstrations. Do not publish private or sensitive information.
- `localStorage` can be cleared by the browser, and reports do not automatically appear on another student's device.

## Suggested team contribution plan
- Member 1 / Group leader: homepage, project coordination and GitHub README.
- Member 2: Lost Items and Found Items pages.
- Member 3: report form, validation and localStorage logic.
- Member 4: CSS, responsive design, JSON data and testing.

Each member should make commits from their own GitHub account and be able to explain their contribution. Confirm the approved group size with the lecturer because the assignment handout states groups of five or six.

## Technologies
HTML, CSS, JavaScript, JSON, DOM, Fetch API and localStorage.
