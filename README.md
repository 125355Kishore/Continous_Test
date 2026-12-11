
## CI/CD impacted-test execution

The `Application UI automation` GitHub Actions workflow runs automatically for pull requests targeting `main` and pushes to `main`. It can also be started manually with an optional baseline commit or branch.

For each run, the workflow:

1. Checks out the application and automation repositories.
2. Finds changed application files against the PR base, push baseline, or selected manual baseline.
3. Builds and starts the application.
4. Calls `POST /api/map/build` to map changed app files to Gherkin scenarios and automation code.
5. Runs high-confidence impacted Cucumber scenarios only.
6. Runs the full suite if mapping is missing or incomplete.
7. Uploads the map, test selection, Cucumber reports, and application logs.
