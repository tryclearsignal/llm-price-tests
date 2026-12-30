# Does updating Pi fix the estimate?

A team has $10 for standard Gemini 3.6 Flash requests on December 30, 2026. Each job uses 1,000 fresh input tokens and 500 billed output tokens. With the bundled price in Pi 1.10.0 the budget covers **3,809** jobs. Updating to 1.11.0 or 1.12.0 cuts the estimate to **1,904** jobs. Google's [published increase](https://aistudio.google.com/docs/models/gemini-3.6-flash#pricing) takes effect January 1.

Which release gives the right estimate depends on *when the jobs run*.

| Synthetic request | Pi 1.10.0 | Pi 1.11.0 and 1.12.0 | Vendor rate applied to that request |
|---|---:|---:|---:|
| Gemini 3.6 Flash, Dec 30 | $0.002625 | $0.005250 | [$0.002625](https://aistudio.google.com/docs/models/gemini-3.6-flash#pricing) |
| Same job, Jan 4 | $0.002625 | $0.005250 | [$0.005250, scheduled](https://aistudio.google.com/docs/models/gemini-3.6-flash#pricing) |
| Gemini 2.5 Pro ID, same counts, Dec 30 | $0.002625 | $0.005250 | [$0.002625 via 3.8 Flash](https://aistudio.google.com/docs/deprecations#gemini-2.5-pro-models) |
| GLM 5.4 via Mistral, Dec 30 | $0.0198 | $0.0238 | [$0.0238](https://docs.mistral.ai/models/zai-glm-5-4) |
| GPT-5.6 Sol, Dec 30 | $0.0700 | $0.0700 | [$0.0925](https://developers.openai.com/api/docs/pricing.md) |

GLM here has 100,000 cached inputs, 1,000 fresh inputs and 1,000 outputs. Sol has 10,000 [30-minute writes](https://developers.openai.com/api/docs/guides/prompt-caching) and 1,000 outputs. [Exact cases](../cases.json) include the token splits, rates and sources.

## Reproduce the comparison

From the project root, in a clean checkout with Node 24, npm and Python 3.9 or later. The install needs the network. The test runs offline and needs no API key.

```sh
work=$(mktemp -d)
cp pi/quote.mjs cases.json check.py "$work/"
cd "$work"
npm install --prefix "$work" --no-audit --no-fund --ignore-scripts @earendil-works/pi-ai@1.12.0
node --permission --allow-fs-read="$work" quote.mjs > estimates.json
python3 -I check.py estimates.json
```

Expect exit 1 and `9 compared, 3 different, 3 skipped`. With 1.11.0 the result is the same. With 1.10.0 expect `6 compared, 3 different, 6 skipped`. The [adapter](quote.mjs) prints skipped names on stderr. It requires an exact provider and model ID, even when a legacy name still routes to a supported model. A skip says nothing about the price.

Only [Pi’s local calculation](https://github.com/earendil-works/pi/blob/145f6b3a1f9239e82e587ad60a17290227ae1b55/packages/ai/src/models.ts#L1337) and the price files shipped with those releases are under test. The function takes a model and token counts. It gets the same inputs for both Flash dates. Separate yesterday’s cost from tomorrow’s forecast before using either one to stop a queue.

Figures use the standard direct APIs, short text contexts and vendor schedules checked December 30, 2026. No paid requests ran. Provider-reported charges, subscription plans, refreshed catalogs and custom model settings can all differ.
