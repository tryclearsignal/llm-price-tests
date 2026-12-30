# Should I turn off Gemini 4 cache writes on January 12?

[Download the workbook in Japanese](https://raw.githubusercontent.com/tryclearsignal/llm-price-tests/main/gemini-cache/gemini-cache.xlsx) · [Test cases](examples.csv) · [日本語](README.md)

First find out **who put the shared material in the cache**. Google [plans to charge for writes on January 12, 2027](https://aistudio.google.com/docs/caching?generate-content=true#gemini-4-caching-pricing-changes). Disabling writes still allows a request to read an existing entry. Two jobs with the same hit rate can have opposite answers.

These estimates use the Gemini API, [Gemini Carbon](https://aistudio.google.com/docs/pricing#gemini-4-carbon), Standard, text only. Checked December 30, 2026. We exclude tool use, taxes and negotiated discounts. Batch is outside this change.

## Try two jobs on the same numbers

Suppose your team asks questions about shared documents. Over many requests you send 100 million input tokens including 25 million cache hits, and generate 8 million answer tokens and 2 million thinking tokens. Assume 60 million of the remaining 75 million tokens are written and 15 million are billed as ordinary input. December's total is $505. Fewer eligible writes cut the premium and can change the answer.

| Under the proposed rates | Writes on | Writes off | Change if off |
| --- | ---: | ---: | ---: |
| A. This job creates all the entries it reuses. Turning off writes loses all the hits. | $565 | $600 | +$35 |
| B. Another job in this project just created the entries. All hits survive. | $565 | $505 | −$60 |

The other job costs the same either way, so we left it out. These are two limiting cases with fixed input and output volumes. Your own savings depend on reuse.

On Standard, a million ordinary input tokens cost $4, a million reads cost $0.20 and a million written tokens will cost $5. Each write you avoid saves the $1 premium per million. Each read you lose costs another $3.80 per million. Output, including thinking, costs $20 per million.

Let W be the number of tokens that would be written. Let L be the reads lost if you stopped writing. Both are token counts.

```text
USD change when off = (3.80 × L − 1.00 × W) / 1,000,000
```

Keep writes if L exceeds 5/19 of W. The denominator in that 26.3% threshold is **written tokens**. A dashboard showing hits divided by total input can't settle the question.

In the workbook, change B16 from 25000000 to 0 to switch from A to B. For your own case clear every blue cell first. Paste whole numbers as values only. Leave unknowns blank. B6 through B9 are total input, candidate tokens, thinking and reads. B15 and B16 are W and L. B20 is the change in dollars if you turn off writes. Negative means cheaper with writes off. 要確認 means a number is missing or inconsistent. There are no macros or automatic price updates.

## What if my logs don't show writes?

Subtracting reads from input gives an upper limit on W. [Google describes cases](https://aistudio.google.com/docs/caching?generate-content=true) where the last 2,050 tokens of a previous request are processed again at the standard rate. Do not count every uncached token as a write.

In A you would lose $95 of read discounts. Even if all 75 million uncached tokens qualified, stopping could save at most $75 in write premiums. **Keeping writes saves at least $20** as long as all 25 million hits depend on this job. In B the most you could save by stopping is $75 and the actual saving is the premium on however many tokens were written. If you also don't know which reads would survive, run both cases before deciding.

## Recheck a December export

A [Japanese guide](https://tsuginote-news.com/articles/2026-11-07-gemini-4-argon-price-estimate) gave a useful spreadsheet layout and left two questions open. [Google's December 1 changelog](https://aistudio.google.com/docs/changelog#12-01-2026) confirms the read rate and counts thinking as output. On December 15, calls using `gemini-4-argon` began routing to Carbon. Thinking volume can change.

On December 30 the publisher's [JSON](https://tsuginote-news.com/price-log.json) flagged its API table as stale, last checked December 11. The Argon row still held the $2/$10 introductory rates. The [accompanying text](https://tsuginote-news.com/ai-models) gave the end date of November 30. A file's export date tells you little about when a row took effect.

For [generateContent usageMetadata](https://aistudio.google.com/api-reference/generate-content), put `promptTokenCount`, `candidatesTokenCount`, `thoughtsTokenCount` and `cachedContentTokenCount` in C, D, E and F respectively. Input already includes reads. Use nonnegative integers, check F ≤ C and calculate in USD. A blank means unknown.

```text
=IFERROR(IF(AND(COUNT(C2:F2)=4,TYPE(C2)=1,TYPE(D2)=1,TYPE(E2)=1,TYPE(F2)=1,MIN(C2:F2)>=0,SUMPRODUCT(MOD(C2:F2,1))=0,F2<=C2),((C2-F2)*4+F2*0.2+(D2+E2)*20)/1000000,"Check counts"),"Check counts")
```

At the same volumes as above, December costs $600 with zero reads, $505 with 25 million reads, and $296 with 80 million reads. If the export omitted F, zero reads gives an upper bound. These four fields alone don't tell us W or which hits depend on this job.

## When to revisit

[Google describes the per-request control](https://aistudio.google.com/docs/caching?generate-content=true#opt-out-cache-writes) as taking effect on January 12. For generateContent REST it is `"cacheControl":{"mode":"OFF"}`. For a real comparison include downstream turns and avoid letting the on group warm the off group's cache. Verify billed volume after the effective date.

A team using Batch can defer this decision until Google names a date for that tier. What change would make you reopen your estimate? [Ask publicly](https://github.com/tryclearsignal/llm-price-tests/issues/new?template=01-follow.yml) or [request a private watch](https://tryclearsignal.ai/agents). The Clear Signal team checks public sources for 90 days, free. Only give a public condition you're authorized to share. Keep your usage, prompts, bills and keys private.
