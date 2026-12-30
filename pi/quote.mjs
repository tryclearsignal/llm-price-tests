// Run beside cases.json with @earendil-works/pi-ai installed locally.
// Ask Pi for a quote using only its bundled provider catalogs. No API calls.
import { readFileSync } from "node:fs"
import { calculateCost } from "@earendil-works/pi-ai/models"
import { ANTHROPIC_MODELS } from "@earendil-works/pi-ai/providers/anthropic.models"
import { DEEPSEEK_MODELS } from "@earendil-works/pi-ai/providers/deepseek.models"
import { GOOGLE_MODELS } from "@earendil-works/pi-ai/providers/google.models"
import { MISTRAL_MODELS } from "@earendil-works/pi-ai/providers/mistral.models"
import { OPENAI_MODELS } from "@earendil-works/pi-ai/providers/openai.models"
import { ZAI_MODELS } from "@earendil-works/pi-ai/providers/zai.models"

const catalogs = { anthropic: ANTHROPIC_MODELS, deepseek: DEEPSEEK_MODELS,
  google: GOOGLE_MODELS, mistral: MISTRAL_MODELS, openai: OPENAI_MODELS, zai: ZAI_MODELS }
const { cases } = JSON.parse(readFileSync(new URL("./cases.json", import.meta.url), "utf8"))
const quotes = Object.create(null)
for (const test of cases) {
  const model = catalogs[test.provider]?.[test.model]
  if (!model || model.provider !== test.provider || model.id !== test.model) {
    console.error(`Skipped ${test.case}: no exact ${test.provider}/${test.model}`)
    continue
  }

  const { uncached_input: input, output, cache_read: cacheRead, write_5m = 0, write_30m = 0,
    ...other } = test.tokens
  if (Object.keys(other).length) throw Error(`Unmapped token type in ${test.case}`)
  const cacheWrite = write_5m + write_30m
  // Pi accepts counts, but no date. Hold the same price file fixed across dates.
  const usage = { input, output, cacheRead, cacheWrite,
    totalTokens: input + output + cacheRead + cacheWrite, cost: {} }
  const { total } = calculateCost(model, usage)
  if (!Number.isFinite(total)) throw Error(`Invalid estimate in ${test.case}`)
  quotes[test.case] = total
}
console.log(JSON.stringify(quotes, null, 2))
