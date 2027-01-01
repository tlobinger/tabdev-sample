# tabdev-sample

A sample project for trying tabdev, a dev box in a browser tab. It is a
tiny todo list web app, small enough to clone, install and test in a few seconds, and free to change, break and
push to.

## Try it

```sh
git clone https://github.com/tlobinger/tabdev-sample
cd tabdev-sample
npm ci
npm test
```

`npm run dev` serves the page, `npm run build` builds it into `dist/`, and `npm run typecheck` checks the types.

## What is in it

- `src/todos.ts`: the todo list's rules as pure functions (add, toggle, rename, remove, filter, save and load).
- `src/todos.test.ts`: their unit tests ([Vitest](https://vitest.dev)).
- `src/main.ts`, `index.html`, `src/style.css`: the page, which only renders what `todos.ts` returns.

The only dependencies are TypeScript, Vite and Vitest, each pinned to an exact version, with the full tree in
`package-lock.json`.

## Changing it

`main` only changes through pull requests. Things worth trying: a due date per todo, editing a title in place
instead of the prompt, or a "mark all done" button, each with a test in `src/todos.test.ts`.

## Checks and landing

Checks run on Box 2 with bx2: `bx2 test` from a worktree that `bx2 new NAME` made runs every check of `bx.toml`'s
`[check]` tables, uncommitted edits included, and `bx2 land --wait` from it lands the branch once they pass: it
pushes to `main`, closes the pull request and removes the worktree. Check that the commit it prints is on
`origin/main`. Never `gh pr merge` or GitHub's page. Fallback: while bx2's landing has stopped for 30 minutes, `bx
land` still works, since `bx.toml` keeps bx's `[part]` tables (keep each pair equal) and CI still runs `bx ci`.

## License

[MIT](LICENSE)
