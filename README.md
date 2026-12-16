# tekxone

A React + Vite agency website with an interactive Three.js neural hero, a static service catalog, and email-draft booking requests.

## Run locally

1. Install dependencies:

   ```sh
   npm install
   ```

2. Set `VITE_WHATSAPP_NUMBER` in `.env` to the business WhatsApp number in international format using digits only (country code included, no `+`, spaces, or dashes).

3. Start the website:

   ```sh
   npm run dev
   ```

The website runs at `http://localhost:5173`. Submitting a service booking opens the visitor's default email app with the booking details addressed to `teamtekxoneaaaa@gmail.com`. The visitor must review and send the email. Contact forms use WhatsApp. The service list is maintained in `src/lib/services.js`.

## Production

GitHub Pages hosts the website. Add `VITE_WHATSAPP_NUMBER` as a repository Actions variable, then run the GitHub Pages workflow or push a change. Booking emails are not sent automatically; each visitor submits the prefilled draft from their email app.

## Checks

```sh
npm run build
npm run lint
```
