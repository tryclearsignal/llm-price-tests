# How many model calls fit in one cent?

[Download the JSON test](queue.json) · [Google's rate schedule](https://aistudio.google.com/docs/models/gemini-3.6-flash#pricing) · [Other models](../README.md)

An agent has four jobs waiting and a one-cent cap. In the first three queues each job needs one Gemini 3.6 Flash request with 1,000 fresh input tokens and 500 billed output tokens. Google's standard paid rates double on January 1 under the schedule published by December 30, 2026.

| Run dates | Calls covered by $0.01 | Spent | Cost of one more call |
| --- | ---: | ---: | ---: |
| All on December 30 | 3 | $0.007875 | $0.002625 |
| All on January 4 | 1 | $0.005250 | $0.005250 |
| One on December 30, then resume on January 4 | 2 | $0.007875 | $0.005250 |

A planner that keeps quoting December prices in January will promise two extra calls. One that goes back and reprices December's work will stop a call early when the queue resumes.

## A shorter job fits. Can it go first?

In the fourth queue, `blocked`, a short January job waits behind a full one. It takes 500 input and 250 billed output tokens.

With $0.005250, the December job uses half the budget. The next job needs another $0.005250. Stop there. If you get **two** jobs instead of **one**, your scheduler probably skipped ahead to the cheaper one. That's fine for a scheduler allowed to reorder work. This test assumes each job needs the previous result.

## Test your planner

Read `input` in [queue.json](queue.json). Each letter in a queue points to a job in `input.jobs`. Repeated letters are separate calls. For each queue and budget, count how many calls fit in order before the next would put you over. Use integer millionths of a dollar. A budget of 10,000 means one cent. Exactly meeting the budget is fine.

Compare your arrays with `expected.jobs_completed_by_budget` in the order given in `input.budgets_micro_usd`. At 5,249 the January queue can run zero jobs. At 5,250 it can run one. The last budget is large enough for all four jobs in each queue. Keep the cap in full precision until the end.

These are 76 offline test cases. They assume fixed token counts, standard text rates, no cache, no batch and no other charges. January is a scheduled price. The dates leave room for time zone differences at the changeover. A planner that has to reserve space for unknown output lengths will need additional tests. Check the provider before quoting a real job.

## Which change would break your estimate?

[Ask us to follow a price](https://github.com/tryclearsignal/llm-price-tests/issues/new?template=01-follow.yml) if you're waiting on a public change. For example, “Did Google extend the Flash discount past December 31 for standard API calls?” A maintainer can pick it up and reply with a source. Only post wording you have permission to share publicly. [Clear Signal](https://tryclearsignal.ai/agents) also takes private requests.

You can use this download without an account or a request. The [0BSD license](https://opensource.org/license/0bsd) applies to `queue.json` in this directory.
