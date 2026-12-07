# Framework app contract

Every framework lives in `frameworks/<id>/` with its own `Dockerfile`. The folder's contents are gitignored; only `frameworks/.keepme` is tracked. The suite is the list in `src/lib/bench/contract.ts` (`SUITE`). To add a framework, append one line there with a lowercase, dash-separated id and its display name; the id is also its folder name and its result file name (`benchmarks/<id>.md`). Print patterns repeat in list order after the seventh framework.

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

Every response is `application/json`.

| Route | Request | Response |
| --- | --- | --- |
| `GET /users/:id` | id 1–999 during load | `200` the user, `404` if it doesn't exist |
| `POST /users` | `{"name","email","age","active","tags"}` | `201` the stored user with a new `id` above 1000; `422` when `name` or `email` is missing or empty, or `age` isn't an integer |
| `GET /users?limit=100` | | `200` users 1..limit in id order |
| `POST /users/bulk` | an array of 100 users | `200` `{"count": 100, "ageSum": <sum of age>}` after parsing and validating every item |
| `GET /compute?n=100000` | | `200` `{"n": 100000, "primes": 9592}`: count primes below n by trial division over odd divisors up to √k, computed on every request (no memo) |

`POST /users` runs under load for minutes, so the store keeps at most 100,000 created users: when it is full, the oldest created user is dropped. Seed users are never dropped.

## /client page

`GET /client` returns an HTML page built the way the framework is normally used (its router, its components, its production build). It renders a table of seed users and has four buttons:

| Button id | What it does |
| --- | --- |
| `create` | replaces the table with users 1..1000 (one row each: id, name, email, age) |
| `update` | appends `" !"` to the name of every 10th row |
| `filter` | keeps only rows where `active` is true |
| `clear` | removes every row |

When the page is interactive it sets `data-saitobench-ready` on any element. The runner times each click until the next frame is laid out, 7 times at 4x CPU throttle, and keeps the median. The page loads no fonts, images or third-party scripts.
