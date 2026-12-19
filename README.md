# CTFA website concept

A concept design for the Chinese Taipei Football Association's website, in Chinese and English. It is a demo, not the official site. Anything marked "sample" is invented, and its forms save and send nothing.

CTFA's name, logo, photos and text belong to CTFA and their owners. Club crests belong to the clubs.

## Run it

    npm install
    npm run media      (attachments from ../scraped-data into public/media/files/; kept out of git, so the public demo links to the same files on CTFA's site)
    npm run dev

To bring in posts copied from CTFA's old site (`../tools/copy_posts.py`): `npm run import:posts`, then `npm run media` and `npm run check:content`.

Then open http://localhost:4321. Every push to `main` publishes the site.
