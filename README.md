# AI-Assisted Spring Boot Interview Lab

An eight-step browser guide for ORD-142. The learner edits a separate Spring Boot project in Cursor. Answers stay in local storage for this origin and browser. Download the final Markdown submission and share it with a human reviewer alongside the code changes and tests. Nothing is uploaded or automatically graded.

## Run the guide

Use Node 22.12+ and the `zip` command.

```sh
npm ci
npm run dev
```

Both `npm run dev` and `npm run build` package `starter/` into `public/orders-starter.zip`. Restart the development server after editing the starter to refresh the download. Deploy only `dist/` after `npm run build`.

## GitHub Pages

The production build uses relative URLs so the guide and downloads work under `https://OWNER.github.io/REPO/`. After pushing the project to GitHub, choose **Settings → Pages → Source → GitHub Actions**. Under **Actions → Publish course to GitHub Pages**, select **Run workflow** on the default branch. Repeat to publish updates. The workflow publishes only `dist/`.

Progress saved on a different host does not transfer. Download any completed submission before switching hosts.

## Verify

```sh
npx playwright install chromium
npm test
```

The tests launch a local server by default. Set `LAB_URL` to test a deployed build instead. Run `node scripts/checklist.mjs` to regenerate the one-page PDF if the audit or test cases in `src/course.js` change.

With JDK 17 or 21 and Maven 3.8+, run `mvn -f starter/pom.xml test`. Exactly one test should fail: `OrderServiceTest.rollbackOnLogFailure` expects `PENDING` but reads `CANCELLED`. The failing test is part of the exercise. Use an extracted copy of the ZIP for practice rather than editing `starter/`.
