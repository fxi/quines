# quines

Tiny web pages that draw with their own source code: [fxi.io/quines](https://fxi.io/quines/)

## Add one

    vim projects/public/skull_2028.html

Commit, push: it is online. There is no list to update.

- **Name**: `<subject>_<year>[_<variant>].html`, in lowercase. It becomes the address: `/quines/skull_2028`.
- **Explanation**, optional: `skull_2028.md` next to it, or `skull_2028.info.html` for a full page. It adds the `info` link.
- **Short address**, optional: start the `.md` with

      ---
      alias: skull28
      ---

- **Unlisted**: use `projects/unlisted/`. The page opens with its exact name or alias, and appears nowhere on the site. It is still readable in this repository.

The site finds partial names too: `/quines/?skull`, `/quines/2027`.

## Work on it

    npm install
    npm run dev     # reloads on every :w
    npm test
    npm run build

Quines are published as they are, byte for byte.
