# CTFA website concept

A concept design for the Chinese Taipei Football Association's website, in Chinese and English. It is a demo, not the official site. Anything marked "sample" is invented, and its forms save and send nothing.

CTFA's name, logo, photos and text belong to CTFA and their owners. Club crests belong to the clubs.

## Run it

    npm install
    npm run media      (photos and files from ../scraped-data into public/media/, kept out of git)
    npm run dev

To bring in posts copied from CTFA's old site (`../tools/copy_posts.py`): `npm run import:posts`, then `npm run media` and `npm run check:content`.

Then open http://localhost:4321. Every push to `main` publishes the site.
