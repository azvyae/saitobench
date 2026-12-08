# Framework app contract

Every framework lives in `frameworks/<id>/` with its own `Dockerfile`. The folder's contents are gitignored; only `frameworks/.keepme` is tracked. The suite is the list in `src/lib/bench/contract.ts` (`SUITE`). To add a framework, append an entry there with a lowercase, dash-separated id, its display name, its website and its source repository (both are linked from its head-to-head pages), and add its one-paragraph note to `src/lib/i18n/frameworks.ts`; the id is also its folder name and its result file name (`benchmarks/<id>.md`). Print patterns repeat in list order after the seventh framework.

`bun run bench:verify <id>` builds the image, starts it and checks every rule below without load.

## Image

- Listens on port **8080**, HTTP/1.1 with keep-alive.
- Runs in production mode (no dev server, no debug logging per request).
- Declares its version and runtime, which end up in the result file:

  ```dockerfile
  LABEL saitobench.version="2.49.0" saitobench.runtime="bun 1.3.4"
  ```

- Must work with `--cpus=2 --memory=2g --memory-swap=2g`. Worker or process counts should match 2 CPUs.
- Written the way the framework's own docs suggest for production. Faster is welcome in a pull request as long as it stays idiomatic: no hand-rolled HTTP servers inside a framework app, no caching answers the contract says to compute.

## Data

No database, no cache, no files. At start the app holds users `1..1000` in memory, each one built as:

```
id      n
name    "User n"
email   "usern@example.com"
age     18 + (n * 7) % 60
active  n % 3 != 0
tags    ["t" + n % 5, "t" + n % 7]
```

JSON keys are exactly `id, name, email, age, active, tags`; key order doesn't matter, but the runner compares values exactly.

## Routes

Every response is `application/json`, except `/ssr` and `/client`, which are HTML.

| Route | Request | Response |
| --- | --- | --- |
| `GET /users?limit=1000` | | `200` users 1..limit in id order, about 100 KB of JSON (serialization) |
| `POST /process` | an array of users 1..1000, about 100 KB of JSON | `200` `{"count": 1000, "scoreSum": <sum of scores>}`; `422` when any item is invalid |
| `GET /ssr` | | `200` `text/html`: the server-rendered page described below |

`POST /process` measures deserialization, validation and CPU work together. The app parses the body and validates every item: `id` and `age` are integers, `name` and `email` are present and not empty, `active` is a boolean and `tags` an array of strings when given. One invalid item makes the whole request a `422`. Then each user gets a score, the number of primes below `1000 + age * 50`, counted by trial division over odd divisors up to √k on every request (no memo). The answer stays small on purpose, so serialization isn't measured twice.

## /ssr page

`GET /ssr` measures server-side HTML rendering. It answers a complete document (starting with `<!doctype html>`) rendered by the framework's own page system: Blade, Svelte or React components, Go or Rust templates, whatever the framework's docs use for a normal page. Hand-built strings don't count.

The page holds a `<table>` of users 1..100 in id order, one row each:

```html
<tr data-id="7"><td>7</td><td>User 7</td><td>user7@example.com</td><td>67</td><td>yes</td><td>t2, t0</td></tr>
```

Cells are id, name, email, age, `yes`/`no` for `active`, and the tags joined with `", "`. Markup around the table (layout, head, scripts the framework adds) is up to the framework.

The page is rendered on every request, with no page or fragment cache. The one exception is an ISR variant (its id ends in `-isr`): it exists to show the framework's incremental static regeneration, so it may answer `/ssr` from its page cache and render again in the background, as its docs describe.

## /client page

`GET /client` returns an HTML page built the way the framework is normally used (its router, its components, its production build). It renders a table of seed users and has four buttons:

| Button id | What it does |
| --- | --- |
| `create` | replaces the table with users 1..1000 (one row each: id, name, email, age) |
| `update` | appends `" !"` to the name of every 10th row |
| `filter` | keeps only rows where `active` is true |
| `clear` | removes every row |

When the page is interactive it sets `data-saitobench-ready` on any element. The runner loads the page once to warm up, then times each click until the next frame is laid out over 3 more runs at 4x CPU throttle, and keeps the median. The page loads no fonts, images or third-party scripts.
