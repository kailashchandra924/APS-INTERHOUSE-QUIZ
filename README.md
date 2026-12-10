# Inter House Maths Quiz 2026 – Army Public School, Mumbai
Full-function quiz portal (admin + 4 teams, live buzzer, scoring, timer, final result).

## Run
    node server.js        # needs Node.js 16+, no npm install required
    open http://localhost:3000

## Host online
Any host that runs Node.js works (Render, Railway, Fly.io, a VPS, cPanel "Node.js App"):
 - Start command: `node server.js`   (uses the PORT the host provides)
 - Use HTTPS (hosts above provide it). Share the one URL with all teams and the admin.
 - Keep it to ONE running instance (state is held in memory and saved to data.json).
 - Use a persistent disk if you want data to survive restarts (set DATA_FILE=/path/data.json).

## Passwords (change in server.js or set environment variables)
 ADMIN_PASSWORD (default Maths@2026)
 ASHOKA_PASSWORD / PRATAP_PASSWORD / SHIVAJI_PASSWORD / RANJIT_PASSWORD (defaults NAME@26)
Passwords are checked by the server; scoring/admin changes are rejected without the admin password.

## Questions
Admin → Edit Questions (edit or upload CSV). Initial questions come from qs.json.
Reset everything: stop the server and delete data.json.
