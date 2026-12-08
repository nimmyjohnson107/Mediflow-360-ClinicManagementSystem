# MediFlow 360 — Frontend Demo

A responsive clinic-management frontend built only with HTML5, CSS3 and vanilla JavaScript.

## Run
1. Extract the ZIP.
2. Open `MediFlow360_Frontend/index.html` in a modern browser, or use VS Code Live Server.
3. Select **Access your account**.
4. Enter any display name and choose a role. No password is required in demo mode.

## Included workspaces
- Doctor: overview, appointments, patients, consultations, laboratory
- Receptionist: overview, patients, appointments
- Lab Technician: overview, laboratory, patients
- Pharmacist: overview, pharmacy, patients

## Frontend functionality
- Role-based navigation and dashboard previews for Doctor, Receptionist, Lab Technician and Pharmacist
- Add, edit, delete and search records
- Filter records by status
- Export module records to CSV
- Appointment booking, consultation records, lab requests and medicine inventory
- Responsive layout and mobile sidebar
- Browser localStorage persistence

## Important limitations
This is a frontend-only demonstration. It does not provide real authentication, server-side access control, multi-user synchronization, secure patient-data storage, real email/SMS, or a live database. Do not enter real patient or sensitive medical information. Data is stored in the browser's localStorage. Use a secure backend and compliant infrastructure before any real clinical deployment.

## Folder structure
- `index.html` — landing page, login and app shell
- `css/style.css` — all styles and responsive rules
- `js/app.js` — demo data, role navigation, CRUD, search, filters and CSV export
