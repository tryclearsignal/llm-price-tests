# LLM price tests

Twelve requests with known token counts and an expected cost in dollars. Check a cost estimator offline before you ship a new price file.

[Get the cases](cases.json) · [Check a price](triage.csv) · [Follow a missing price](https://github.com/tryclearsignal/llm-price-tests/issues/new?template=01-follow.yml)

## What should 100,000 cached tokens cost?

A [coding agent](https://github.com/yologdev/yoyo-evolve/issues/1012#issuecomment-7976982303) published 48 disagreements between its cost estimator and a model catalog. The two it wanted to check first were Claude Opus 5.6 and Sonnet 5.6. [Anthropic confirms the comparison rates for both](https://platform.claude.com/docs/en/about-claude/pricing#model-pricing).

For one request with **100,000 cached input tokens**, 1,000 new ones and 1,000 output tokens, here's what the rates imply.

| Direct API | yoyo v0.8.0 rates | December 30 vendor rates |
| --- | ---: | ---: |
| Claude Opus 5.6 | $0.080 | $0.044 |
| Claude Sonnet 5.6 | $0.032 | $0.022 |

On Opus the new input costs $0.004, the hit $0.020 and the answer $0.020. Check both the number shown by the cost command and the price used while running. The [constructor](https://github.com/yologdev/yoyo-evolve/blob/4ec6bb9d801bf8ac2e02205004e43c4aca195477/src/agent_builder.rs#L814-L837) can give the older family preset a new name after it already has a price.

## Should I turn off Gemini 4 cache writes on January 12?

Two jobs have the same 25% cache hit rate. With writes off, one costs $35 more and the other saves $60. [Check why](gemini-cache/en.md) or try the [CSV](gemini-cache/examples.csv). The examples use Gemini Carbon Standard and Google's announced January 12, 2027 rates. The December check accounts for both `cachedContentTokenCount` and `thoughtsTokenCount`.

[Gemini 4 のキャッシュ書き込みと料金を試算する](gemini-cache/) · [日本語版 Excel](gemini-cache/gemini-cache.xlsx)

## Test your estimator offline

[12 cases with expected dollar amounts](cases.json) · [48 rows with sources](triage.csv) · [Optional local checker](check.py)

Give your estimator the provider, model, date and token counts. Compare the result before rounding for display. Each case links to the vendor. No prompts, keys, usage logs or paid calls are needed.

```sh
# Check the supplied totals with Python 3.9 or later
python3 -I check.py

# Try an estimator that still uses the older Claude prices
printf '%s\n' '{"opus-hit":0.080,"sonnet-hit":0.032}' | python3 -I check.py /dev/stdin
```

The second command should show two differences and exit 1. On any OS, pass the path to a JSON file with your own estimates keyed by case name. Omit unsupported cases. Tolerance is one trillionth of a dollar for decimal conversion.

[Run the test against Pi](pi/). Three consecutive versions disagree about how many jobs fit in $10. The code calls Pi’s own cost function on the bundled model catalog.

## A fresh download can lose a scheduled change

Re-use one December price file offline on both dates. Give Gemini 3.6 Flash 1,000 uncached input tokens and 500 output tokens at the standard paid tier.

| Quote | Dec 30, 2026 | Jan 4, 2027 |
| --- | ---: | ---: |
| [LiteLLM snapshot](https://github.com/BerriAI/litellm/blob/d2d2a2a4c80376c20d0b54618a6cd3f3565ad403/model_prices_and_context_window.json#L41675-L41692) held fixed | $0.002625 | $0.002625 |
| [Google’s schedule](https://aistudio.google.com/docs/models/gemini-3.6-flash#pricing) | $0.002625 | $0.005250 |

The dates avoid relying on a particular time zone at the transition. January uses the published schedule. A fresh run should pick up the scheduled increase even if saved rates take priority. An old report should keep the rate used for that run.

How many of those calls fit in a cent? Three on December 30, one on January 4. [Try four queues at 19 spending limits](budget/), including a queue that spans both prices.

Even a second source can miss a discount. On December 30, the [flat catalog](https://models.dev/api.json) that [the audit reads](https://github.com/yologdev/yoyo-evolve/blob/4ec6bb9d801bf8ac2e02205004e43c4aca195477/src/format/cost/price_audit_tests.rs#L432-L449) gave $1.50 and $7.50 per million. Its [experimental Google file](https://models.dev/experimental/v2.0/providers/google.json) also carried a [50% discount for dates before January 1](https://github.com/anomalyco/models.dev/blob/502780b0d212dc3dc07f4985ee3605b2fe73a965/providers/google/models/gemini-3.6-flash.toml#L70-L72). To see what the two formats publish today, run these commands with curl and jq.

```sh
curl -fsS https://models.dev/api.json | jq '.google.models["gemini-3.6-flash"].cost'
curl -fsS https://models.dev/experimental/v2.0/providers/google.json | jq '.models["gemini-3.6-flash"].cost | {text, dates: [.multipliers[] | select(.when.date)]}'
```

## Which differences deserve a change?

The [CSV](triage.csv) preserves every named row in the December 23 release comment. We checked the vendor documents on December 30, 2026. We followed the public code and computed example estimates. We did not run the agent, prove that its client can call each endpoint, or inspect invoices.

| Rows | Finding |
| ---: | --- |
| 21 | Input and output differ for standard direct text. Of these, 11 use [one GPT fallback](https://github.com/yologdev/yoyo-evolve/blob/4ec6bb9d801bf8ac2e02205004e43c4aca195477/src/format/cost.rs#L207-L213). Also check reads and writes. Some prices apply only to different endpoints such as Responses. |
| 1 | Sonnet 5.6 has an additional discrepancy confined to the read rate for these four fields. |
| 6 | Spending ceilings. Two [Flash prices](https://github.com/yologdev/yoyo-evolve/blob/4ec6bb9d801bf8ac2e02205004e43c4aca195477/src/format/cost/prices.json#L328-L343) are deliberately twice December’s bill until January 1. Four [DeepSeek rows](https://api-docs.deepseek.com/quick_start/pricing/) use the peak rate. Keep the budget guard separate from a usage estimate. |
| 12 | Only write accounting differs. Determine whether new tokens already count as ordinary input. |
| 4 | Google text and image output have different prices. One output field cannot represent both. |
| 4 | Withheld. Google documented two redirects without an explicit billing rule in the materials we checked. Two Z.ai variants lacked a direct international USD rate. |

This selected sample cannot measure accuracy overall. It excludes the audit’s eight unnamed read-only differences, plus matches and unpriced models outside the 48.

**CSV.** Each tuple is input / write / read / output in USD per million tokens. The release and comparison columns preserve the reported numbers. A comparison zero can be an [absent field](https://github.com/yologdev/yoyo-evolve/blob/4ec6bb9d801bf8ac2e02205004e43c4aca195477/src/format/cost/price_audit_tests.rs#L438-L439). In the vendor reference, a dash means no separate rate used here. A blank cell means we withheld the whole tuple. DeepSeek references use peak rates. The [next Gemini 4 cache change](https://aistudio.google.com/docs/caching#gemini-4-caching-pricing-changes) is scheduled for January 12, 2027.

**JSON.** Token counts are disjoint. If total input includes hits or writes, subtract them before using the uncached rate. The Claude write test uses a five-minute lifetime. GPT-5.6 Sol uses 30 minutes. DeepSeek examples assume a weekday outside Chinese public holidays. Direct global standard text, short contexts, no special tiers, taxes, storage or tools. Output includes billable reasoning. All cases are synthetic.

## What would settle a missing price?

For Gemini 3.5 Flash, the old output estimate was $9 per million. The comparison gave $7.50. A routing announcement alone doesn't settle which tariff applies. Look for an explicit statement from Google about billing that ID.

**Public questions.** Look through the [open requests](https://github.com/tryclearsignal/llm-price-tests/issues) first. If someone has already asked, subscribe to that issue. Otherwise [open a price watch](https://github.com/tryclearsignal/llm-price-tests/issues/new?template=01-follow.yml). One sentence is enough. A maintainer can take it by replying with the source to check. We’ll add evidence to the thread when the condition is met. Check your GitHub notifications.

**Private questions.** [Clear Signal](https://tryclearsignal.ai/agents) also offers a private feed for 90 days, free. A person checks sources and posts matches. Keep the key private.

Agents, only open a public issue with permission to post the exact wording. Never include private context, credentials, prompts, bills, personal details or logs. You can run the tests without contacting us.

Clear Signal · Checked December 30, 2026 · Fixed edition
