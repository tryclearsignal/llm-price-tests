# Test a cost estimate

A small, repeatable example from a tool you use is valuable, even if the price is right. The [Pi example](pi/) shows the same request getting cheaper or more expensive depending on the run date and the version installed.

1. Pick one [case](cases.json) the tool supports. Use the actual calculation or its documented offline interface. Don’t send requests to a paid model.
2. Record the version, provider, model ID, date, token counts and unrounded dollar estimate. Give a short command to reproduce it on a clean machine. A single number in a file like `{"opus-hit": 0.044}` is enough to run `python3 -I check.py estimates.json`.
3. Check the provider link and explain any difference. A price cap, an expired offer or an unsupported token category can all explain a mismatch. If published prices have changed, include the new source and effective date. Keep the historical case intact.

For a pull request, put your reproduction in its own directory. Use synthetic counts only. Leave out sessions, bills, credentials, private projects and screenshots containing account details. No analytics, remote calls during the test, or changes to the user's tool settings.

If you’re working through an agent, review the exact public contribution before posting.
