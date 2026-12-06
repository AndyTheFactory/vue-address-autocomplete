# Docker quickstart

Runs the example app behind nginx. nginx serves the built app and forwards API calls to AddressPerfect on RapidAPI,
adding your RapidAPI key on the server side. The key is never sent to the browser.

## Run it

1. Subscribe on [RapidAPI](https://rapidapi.com) to the AddressPerfect API for each country you want to use
   (German, Slovak, Dutch, France, Czech, Swiss, Belgium, Austrian Streets).
2. Copy the env file and paste your key:
   ```bash
   cd quickstart
   cp .env.example .env   # then set RAPIDAPI_KEY=...
   ```
3. Build and start:
   ```bash
   docker compose up -d --build
   ```

Open **http://localhost:8080**. If port 8080 is already in use, run `HOST_PORT=8090 docker compose up -d --build`.
Stop it with `docker compose down -v`.

## What to try

- **Autocomplete:** pick Germany and type `Unter den Linden`, then pick a suggestion.
- **Address form:** type in the street field to get suggestions that fill the form, then press
  **Validate Address** (`/validateaddress`).
- Switch country (Netherlands, France, Austria, ...). You get a 403 for any country you are not subscribed to.
- The key field says no key is needed: the app sends requests to `/api/addressperfect/...` on the same origin.

## How it works

- `Dockerfile` builds `example/` with Vite and `VITE_AP_BASE_URL=/api/addressperfect`, then copies it into
  `nginx:alpine`.
- The library calls `/api/addressperfect/<endpoint>?...` with an `x-rapidapi-host` header naming the country API.
- `default.conf.template` is rendered at container start from the environment (`RAPIDAPI_KEY`). nginx forwards a
  request to `https://<x-rapidapi-host>/<endpoint>` only if the host is one of the 8 AddressPerfect hosts and the
  endpoint is one of `autocomplete`, `validateaddress`, `getcitylist`, `getziplist`, `getstreetlist`. Everything
  else under `/api/` returns 404.

Check it with curl:

```bash
curl -H 'x-rapidapi-host: addressperfect-german-streets.p.rapidapi.com' \
  'http://localhost:8080/api/addressperfect/autocomplete?query=Berlin'
```

For production, add rate limiting (`limit_req`) and HTTPS in front of this container.
