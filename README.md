# EventHub – Event Management & Registration Platform

Organizations sign up, create events, build a public landing page (no code), design their own registration form, set free ticket categories with seat limits, publish a public link, and manage participants (search, filter, CSV export).

## Tech stack and why
| Part | Choice | Reason |
|---|---|---|
| Frontend | React 18 + Vite + React Router, plain CSS | Fast to build, no heavy UI library, fully responsive CSS |
| Backend | Node.js + Express | Simple REST API, easy to read |
| Database | MongoDB + Mongoose | Event pages, form fields and registration answers are flexible, nested documents. Storing sections, form fields and tickets inside the Event document avoids many joins. |
| Auth | bcrypt-hashed passwords + JWT (7 days) | Stateless, simple |
| Email | Nodemailer (any SMTP, e.g. Mailtrap sandbox) | Without SMTP config the email is only logged in the console |
| Files | Local disk (`server/uploads`) via Multer, images only, max 3 MB | Simple. On free hosts the disk is wiped on redeploy (see known issues) |

## Run locally
Requirements: Node 18+, MongoDB running locally (or a MongoDB Atlas URL).

```bash
# 1. install
npm run install-all

# 2. configure
cp server/.env.example server/.env      # edit MONGO_URI and JWT_SECRET

# 3. (optional) create a demo account
cd server && npm run seed && cd ..

# 4. run both (two terminals)
npm run dev:server     # http://localhost:5000
npm run dev:client     # http://localhost:5173  <- open this
```

### Single-server build (used for deployment)
```bash
npm run build     # builds the React app into client/dist
npm start         # Express serves the API and the built React app on PORT
```

## Test credentials
After `npm run seed` (inside `server/`): `demo@eventhub.test` / `Demo@123`
(You can also just sign up with any email.)

## Features completed
Modules 1–9 (core) plus bonus: two landing page layouts, custom validation rules (min/max length or value), multiple fonts/colors.
1. Organization sign-up (name, email, phone, password, logo, description), login, logout
2. Dashboard: total/active events, total registrations, upcoming and past events, recent registrations, create-event button
3. Event creation (step-by-step) with banner and logo upload
4. Landing page builder: 7 sections (About, Schedule, Speakers, Sponsors, Venue, FAQs, Contact), add/remove/hide/reorder (up/down), section images, colors, fonts, 2 layouts, live preview + full preview
5. Dynamic form builder: 9 field types, required toggle, options for dropdown/radio/checkbox, presets (college, course, year, etc.), reorder, validation on client and server
6. Ticket categories with seats, overall maximum, registration open/close date-time, remaining seats on the public page, automatic stop when sold out or date passed
7. Unique readable URL `/event/<slug>`; publish, unpublish, close registrations, cancel
8. Registration: all answers saved, unique registration ID, ticket stored, confirmation page, confirmation email
9. Event dashboard: stats per ticket, participants table with detail view, search, ticket + date filters, CSV export, edit/publish/close/cancel/delete

## Skipped
Admin panel, QR ticket, drag-and-drop, charts, file-upload field, automated tests.

## Security notes
- Passwords hashed with bcrypt; JWT secret from `.env`; `.env` is git-ignored
- Every event route looks up `{_id, org: loggedInOrg}`, so one organization can never read or change another's event or participants (enforced on the server)
- Update routes accept only whitelisted fields; registration answers are validated on the server against the event's form definition
- Uploads: images only, 3 MB limit, random file names; login/signup rate-limited; helmet enabled; CSV cells that start with `= + - @` are neutralized

## Database schema (MongoDB)
- **Organization**: name, email (unique), phone, passwordHash, logo, description, active
- **Event**: org (ref), name, slug (unique), description, category, date, startTime, endTime, venue, mode, organizerName, contactEmail, contactPhone, banner, logo, headline, tagline, theme{template, primary, background, text, font}, status (draft | published | closed | cancelled), maxRegistrations, regStart, regEnd
  - `sections[]`: type, title, body, image, items[{a,b}], visible (order = array order)
  - `formFields[]`: key, label, type, required, options[], min, max (order = array order)
  - `tickets[]`: name, quantity
- **Registration**: event (ref), regId (unique), ticketId, ticketName, email, data (all answers keyed by field key), createdAt

```
Organization 1 ──< Event 1 ──< Registration
                    └ embeds: sections[], formFields[], tickets[]
```

## Assumptions
- A participant can register more than once with the same email (no duplicate check).
- "Active event" on the dashboard means status = published.
- The public link (slug) is created from the event name once and does not change if the event is renamed.
- Seats are counted per ticket category; if an overall maximum is set, the lower limit wins.
- Registration window defaults to "now until end of the event day" and can be edited.
- Confirmation page shows only the registration ID and event info, not personal answers.

## Known issues
- No automated tests; tested manually.
- Uploaded images are stored on local disk. On hosts with temporary disks (Render free tier) they disappear on redeploy. Use Cloudinary/S3 for permanent storage.
- Email needs SMTP settings; otherwise it is only logged.
- A tiny race window is possible when two people take the last seat at the same moment; the server re-checks after saving and rolls back the extra registration.

## Deploy (Render + MongoDB Atlas, free)
1. Create a free MongoDB Atlas cluster, allow access from anywhere (0.0.0.0/0), copy the connection string.
2. Push this repo to GitHub.
3. On Render: New → Web Service → connect repo. Build command: `npm run build`. Start command: `npm start`.
4. Environment variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Render URL), optional SMTP_* values.
