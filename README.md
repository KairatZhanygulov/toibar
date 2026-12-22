# ToiBar

Static Kazakh/Russian invitation editor. Serve this directory with python3 -m http.server 4173 or import the repository into Vercel as Other with no build step.

The invitation is a snapshot encoded in the URL fragment. It includes the host phone number and event details. Anyone with the link can read, edit or forward it. There is no database, account, link revocation or automatic RSVP tracking. Send a new link after edits. Guests review and send their own WhatsApp replies. Map links search by address.

Smoke test with test data only. Choose a template, switch language, edit details, enter a test number, generate a link and open it in a separate tab. Check the date, message, map and reply options. Do not send a real message during testing.
