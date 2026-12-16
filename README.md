# tekxone

A React + Vite agency website with an interactive Three.js neural hero, a static service catalog, and an SMTP-backed API for service bookings.

## Run locally

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env`. Set `VITE_WHATSAPP_NUMBER` to the business WhatsApp number in international format using digits only (country code included, no `+`, spaces, or dashes). Set `VITE_BOOKING_API_URL` to `http://localhost:3000`.

3. Copy `server/.env.example` to `server/.env` and add SMTP credentials. For Gmail, use an App Password from the sending account; never use its normal password. Keep the credentials private.

4. Start the API and website in separate terminals:

   ```sh
   npm start
   ```

   ```sh
   npm run dev
   ```

The website runs at `http://localhost:5173`. Service bookings are sent directly to `teamtekxoneaaaa@gmail.com`; contact forms use WhatsApp. The service list is maintained in `src/lib/services.js`.

## Production

Deploy the booking API to Render using the included `render.yaml` Blueprint. Configure `FRONTEND_ORIGINS` to the exact website origin, and set `SMTP_USER` and `SMTP_PASSWORD` in Render's environment settings. For Gmail, use an App Password. Do not put SMTP credentials in frontend variables or source control.

After Render deploys the API, add its base URL (without a path) as the `VITE_BOOKING_API_URL` repository Actions variable. Add `VITE_WHATSAPP_NUMBER` there too, then rerun the GitHub Pages workflow or push a change. GitHub Pages hosts the website; Render runs the email API.

Bookings are sent by the SMTP account to the configured recipient, with the customer's email set as Reply-To. The API does not store submissions.

## Checks

```sh
npm run build
npm run lint
```
