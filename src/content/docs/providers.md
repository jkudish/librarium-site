---
title: Sources and engines
description: Research sources, quick/deep variants, AI answer engines, and availability.
order: 5
---

The shared catalog has 19 research sources and seven AI answer engines chosen by name. The website grid and counts read pinned `librarium-spec/sources.json`; `librarium sources --json` reports what your installation can actually use.

## Research sources

| Source | Quick | Deep | Options |
| --- | --- | --- | --- |
| `bing` | Search results via Cloro | — | — |
| `brave` | Answers or search | — | `results` |
| `claude` | Chat with web search | — | `model` |
| `exa` | Search | Research | — |
| `firecrawl` | Search | — | `sources`, `limit` |
| `gemini` | Grounded or chat | Deep Research | `quick` |
| `google` | Search results | — | `collector`, `vertical` |
| `grok` | Web, X, or both | — | `search` |
| `jina` | Search | — | — |
| `kagi` | FastGPT | — | — |
| `keenable` | Search | — | — |
| `openai` | Chat with web search | Research | `model`, `effort` |
| `openrouter` | Grounded or chat | — | `quick`, `model` |
| `parallel` | Turbo or search | Research | `quick`, `processor` |
| `perplexity` | Sonar Pro, search, or agent | Deep Research | `quick`, `deep_effort` |
| `specstream` | Search | Research report | `speed`, `report_depth` |
| `tavily` | Search | — | — |
| `valyu` | Search | Research | `mode`, `output` |
| `you` | Answer or research | Research | `quick` |

Every source has at most one selected quick and deep variant. Variant and option availability differs by language. Inspect local discovery before selection. Deep variants support recovery; quick variants usually run in the calling process.

### Serply: Google web search

Set `SERPLY_API_KEY`, set `sources.google.collector` to `serply` in [configuration](/docs/configuration), and select `google` in `only`. `vertical` defaults to `web`; Google News still needs SerpBase or Cloro. The shared `google` source pins the US and returns up to 10 distinct results from page one. It exposes no locale, device, or result-count option for Serply.

Serply [charges one prepaid credit](https://serply.io/pricing) per successful uncached request. The USD rate depends on your pack, so Librarium records request usage without assuming a USD price. Librarium retries an HTTP 502 once; Serply does not charge for that failed request.

### Keenable: web search

Set `KEENABLE_API_KEY` and select `keenable` in `only`. It searches Keenable's own index at quick depth, with no source-specific options, and returns up to 10 results. Librarium disables Keenable's Cards, whose generated URLs expire after a day. The [keyed search rate](https://docs.keenable.ai/pricing) is $0.004 per credit; Librarium records the provider-reported charge in `cost.reported`. On the default [data policy](https://docs.keenable.ai/data-privacy), Keenable logs queries, results, IP addresses, and user agents with no fixed retention period.

### SpecStream: search and research reports

Set `SPECSTREAM_API_KEY` and select `specstream` in `only`. Choose the Run's depth first, then the provider option for that depth:

| Run depth | Option | Output and price |
| --- | --- | --- |
| `quick` | `speed: "default"` (default) | Up to 10 results and an extracted answer when available, $5 per 1,000 searches |
| `quick` | `speed: "fast"` | Up to 10 ranked results without an answer, $1 per 1,000 searches |
| `deep` | `report_depth: "quick"`, `"standard"` (default), or `"deep"` | A recoverable report at $0.10, $0.30, or $1 per delivered report, respectively |

For example, `librarium.research(question, { depth: 'deep', only: ['specstream'], options: { specstream: { report_depth: 'quick' } } })` requests the least expensive report. `report_depth: 'quick'` is still a report; it does not switch the Run to search. Librarium does not expose extra result blocks or SpecStream's separate row-based Deep Search product. See [Search](https://specstream.ai/docs/web-search) and [Research](https://specstream.ai/docs/research) for provider pricing.

Librarium records reported USD charges in `cost.reported`. When SpecStream provides an answer, the pages it cites become `citations` and the pages it read become `search_results`. With no answer, the search hits are `citations` and `search_results` is omitted. If a local wait times out, the report may still be running remotely; resume the stored Run rather than starting a second report.

## AI answer engines

ChatGPT (`chatgpt`), Gemini (`gemini-app`), Google AI Mode (`google-ai-mode`), Google AI Overview (`google-ai-overview`), Copilot (`copilot`), Bing AI Mode (`bing-ai-mode`), and Meta AI (`meta-ai`) return observations of consumer AI answers. Choose them by name in `only`, directly or through a saved group. They support quick research.

Configure the retrieval service separately from the engine name. SearchAPI is the default and is unchanged.

| Engine | SearchAPI | DataForSEO | Cloro | SerpBase |
| --- | --- | --- | --- | --- |
| `chatgpt` | ✓ | ✓ | ✓ | — |
| `gemini-app` | ✓ | ✓ | ✓ | — |
| `google-ai-mode` | ✓ | ✓ | ✓ | ✓ |
| `google-ai-overview` | ✓ | — | ✓ | — |
| `copilot` | ✓ | — | — | — |
| `bing-ai-mode` | — | — | ✓ | — |
| `meta-ai` | — | — | ✓ | — |

### SerpBase: Google AI Mode

Set `SERPBASE_API_KEY`, set `engines["google-ai-mode"].collector` to `serpbase`, and select `google-ai-mode` in `only`. Add `gl` (country, e.g. `us`) or `hl` (language, e.g. `en`) under that engine's `options`. There is no `priority` or pagination option. Each synchronous lookup costs [3 credits](https://serpbase.dev/docs/google_ai_mode); add `creditUsd` to `options` for a USD estimate. Librarium stores the provider-reported credits as usage, but `cost.reported` stays `null`.

Librarium includes citations only when SerpBase supplies them. Live checks returned no citations and exposed raw highlight markers; one answer also omitted important words. Use another collector when you need cited evidence or complete answer text.

### Cloro: AI answers and Bing search

An engine the configured service cannot retrieve is skipped with `no_collector`. Set `CLORO_API_KEY`, configure `engines["meta-ai"]` with `collector: "cloro"` and `options: { "country": "US" }`, and select `meta-ai` in `only`. For ordinary Bing web results, select `bing` instead; it uses the same key, pins the US, returns organic results, and has no source options. `bing-ai-mode` is the separate Bing AI answer page (bing.com/copilotsearch), not Copilot. Only Cloro retrieves `bing-ai-mode` and `meta-ai`. The PHP package can also use the Firecrawl browser adapter.

DataForSEO and Cloro take a `priority` engine option: `standard` (default) submits a queued provider task that the Run finishes later, even at quick depth; `live` makes one synchronous call. Cloro observes each answer in a logged-out browser session, so it reports no model choice, and it deletes finished tasks 24 hours after submission: a `standard` result not retrieved by then fails. Cloro bills in credits, not USD, so its results carry `cost.reported: null`; the credits charged stay in the stored evidence, together with extras such as ChatGPT brand entities.

Cloro's `chatgpt`, `gemini-app`, `bing-ai-mode`, and `meta-ai` require an uppercase two-letter `country` and accept a two-letter `state` when `country` is `US`. A `standard` task sends `deliverWithinMinutes`, based on the remaining request timeout rounded up and bounded between 1 and 1,440 minutes. Cloro drops overdue tasks without billing; Librarium reports a timeout. The free plan permits one concurrent request, and Librarium does not retry a `live` call. Meta AI frequently declines English “best X” prompts when logged out. Cloro does not bill a refusal; Librarium reports non-retryable `invalid_request` for `PROMPT_REFUSED`. Rephrase instead of retrying.

Cloro charges the same [credits](https://cloro.com/docs/guides/providers.md) for each priority: 5 for ChatGPT or Google AI Overview, and 4 for Gemini, Google AI Mode, Bing AI Mode, or Meta AI. State targeting adds 2 credits where supported. Google web, Google News, and Bing web cost 3 credits for the first page; Librarium only requests that page.

When ChatGPT or Meta AI reports web search queries, the result carries them as `search_queries`. If the field is absent, no web queries were reported; the engine may still have searched. Meta AI's local place lookups (`mapSearchQueries`) are excluded, so an answer based only on those lookups has no `search_queries`.

Multiple engines can use the same service. Their results use `observation: surface`, distinct from research API output. Retrieved observations may differ from a user's account, location, or subscription.

## Costs and credentials

`setup --check` checks credentials offline, not authentication. Queries and selected options are sent to your sources. See [costs and limits](/docs/costs-and-limits) before paid research.
