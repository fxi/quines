# quines

Tiny web pages that draw with their own source code: [fxi.io/quines](https://fxi.io/quines/)

## Add one

One folder per quine:

    projects/public/2028_skull/
      index.html    the quine, alone
      info.md       optional: how it works (or info.html for a full page)
      ...           drafts and notes: the site ignores them

    mkdir projects/public/2028_skull && vim projects/public/2028_skull/index.html

Commit, push: it is online. There is no list to update.

- **Name**: `<year>_<subject>[_<variant>]`, in lowercase. It becomes the address: `/quines/2028_skull`.
- **Short address**, optional: start `info.md` with

      ---
      alias: skull28
      ---

- **Unlisted**: use `projects/unlisted/`. The page opens with its full name or alias, and appears nowhere on the site. It is still readable in this repository.

The site finds partial names too: `/quines/?skull`, `/quines/2027`.

## Work on it

    npm install
    npm run dev     # reloads on every :w
    npm test
    npm run build

Quines are published as they are, byte for byte.
