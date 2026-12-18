---
title: Sources and AI answer engines
description: Research source names, options, and Laravel-specific retrieval services.
order: 4
---

The shared catalog has 19 research sources: `bing`, `brave`, `claude`, `exa`, `firecrawl`, `gemini`, `google`, `grok`, `jina`, `kagi`, `keenable`, `openai`, `openrouter`, `parallel`, `perplexity`, `specstream`, `tavily`, `valyu`, and `you`.

`Librarium::sources()` reports local configured state, variants, options, and offline price hints. A catalog entry is not proof of credentials or current provider access. PHP and JS options and retrieval-service availability differ.

## Source options

Options select behavior under a source name: Bing results come from Cloro with no options, Brave answers/search, Gemini grounded/chat, Grok web/X/both, OpenRouter grounded/chat, Parallel turbo/search and processor, Perplexity quick variant/deep effort, SpecStream speed/report depth, Valyu mode/output, You.com answer/research, Google retrieval service/vertical, and OpenAI model/effort. Validate against the shared catalog and local discovery.

Deep Exa, Gemini, OpenAI, Parallel, Perplexity, SpecStream, Valyu, and You.com support recovery. Sources without a deep variant are skipped. See [costs and limits](/docs/php/costs-and-limits) before paid research.

### Serply: Google web search

Set `services.serply.key` in `config/services.php`, then use `->only(['google'])->options(['google' => ['collector' => 'serply']])`. The shared `google` source pins the US and returns up to 10 distinct results from page one, with no locale, device, or result-count option. `vertical: news` still needs SerpBase or Cloro. Applications that use the lower-level `serply-search` Profile directly can set `gl`, `hl`, `num` (1–10), or `device` (`desktop` or `mobile`) under `librarium.profiles.serply-search.options`.

Serply [charges one prepaid credit](https://serply.io/pricing) per successful uncached request. Set the `requests` rate on `serply:search` in `ai-pricing.prices` to your pack price for USD estimates. Librarium retries an HTTP 502 once; Serply does not charge for that failed request.

### Keenable: web search

Set `services.keenable.key` and use `->only(['keenable'])` at quick depth. The source has no options and returns up to 10 results from Keenable's own index. Librarium disables Keenable's Cards, whose generated URLs expire after a day. The [keyed search rate](https://docs.keenable.ai/pricing) is $0.004 per credit; Librarium records the provider-reported charge in `cost.reported`. On the default [data policy](https://docs.keenable.ai/data-privacy), Keenable logs queries, results, IP addresses, and user agents with no fixed retention period.

### SpecStream: search and research reports

Set `services.specstream.key` and use `->only(['specstream'])`. Choose quick or deep research before setting the source option:

| Run depth | Option | Output and price |
| --- | --- | --- |
| `quick` | `speed: default` (default) | Up to 10 results and an extracted answer when available, $5 per 1,000 searches |
| `quick` | `speed: fast` | Up to 10 ranked results without an answer, $1 per 1,000 searches |
| `deep` | `report_depth: quick`, `standard` (default), or `deep` | A recoverable report at $0.10, $0.30, or $1 per delivered report, respectively |

For example, `Librarium::research($question)->deep()->only(['specstream'])->options(['specstream' => ['report_depth' => 'quick']])->run()` requests the least expensive report. `report_depth: quick` is still a report, not a search. Librarium does not expose extra result blocks or SpecStream's separate row-based Deep Search product. See [Search](https://specstream.ai/docs/web-search) and [Research](https://specstream.ai/docs/research) for provider pricing.

Librarium records reported USD charges in `cost.reported`. When SpecStream provides an answer, the pages it cites become `citations` and the pages it read become `search_results`. With no answer, the search hits are `citations` and `search_results` is omitted. Recover an unfinished report with `find()->refresh()` rather than submitting it again. A failed, cancelled, or payment-required report ends the Run's attempt; a local timeout does not guarantee that the remote report stopped.

## AI answer engines chosen by name

ChatGPT (`chatgpt`), Gemini (`gemini-app`), Google AI Mode (`google-ai-mode`), Google AI Overview (`google-ai-overview`), Copilot (`copilot`), Bing AI Mode (`bing-ai-mode`), and Meta AI (`meta-ai`) return observations of consumer AI answers. Select them by name with `only()` or a saved group at quick depth.

SearchAPI is the default retrieval service and retrieves every engine except `bing-ai-mode` and `meta-ai`. DataForSEO retrieves `chatgpt`, `gemini-app`, and `google-ai-mode` with required location/language controls. Cloro retrieves `chatgpt`, `gemini-app`, `google-ai-mode`, `google-ai-overview`, `bing-ai-mode` (Bing's AI answer page, a different product from Copilot), and `meta-ai`; it does not retrieve `copilot`. An engine the configured service cannot retrieve is skipped with `no_collector`.

### Cloro: AI answers and Bing search

DataForSEO and Cloro take a `priority` option: `standard` (default) submits a provider task that supports recovery even at quick depth; `live` makes one synchronous call. Cloro reads `services.cloro.key`, needs an uppercase ISO `country`, observes answers in a logged-out browser session, and deletes finished tasks 24 hours after submission, so a `standard` result not retrieved by then fails. Cloro bills in credits, so results carry `cost.reported: null`; credits charged and extras such as ChatGPT brand entities stay in `$run->evidence()`. Set your plan's credit rate in laravel-ai-pricing for estimates.

Cloro's `chatgpt`, `gemini-app`, `bing-ai-mode`, and `meta-ai` accept a two-letter `state` when `country` is `US`. A `standard` task sends `deliverWithinMinutes: 1440` because a later refresh can collect the result after the local wait ends. Cloro drops overdue tasks without billing; Librarium reports `cloro.task_dropped`. The free plan permits one concurrent request, and Librarium does not retry a `live` call. Meta AI frequently declines English “best X” prompts when logged out. Cloro does not bill a refusal; Librarium reports non-retryable `cloro.prompt_refused` for `PROMPT_REFUSED`. Rephrase instead of retrying.

Cloro charges the same [credits](https://cloro.com/docs/guides/providers.md) for each priority: 5 for ChatGPT or Google AI Overview, and 4 for Gemini, Google AI Mode, Bing AI Mode, or Meta AI. State targeting adds 2 credits where supported. Google web, Google News, and Bing web cost 3 credits for the first page; Librarium only requests that page.

When ChatGPT or Meta AI reports web search queries, the result carries them as `search_queries`. If the field is absent, no web queries were reported; the engine may still have searched. Meta AI's local place lookups (`mapSearchQueries`) are excluded, so an answer based only on those lookups has no `search_queries`.

Configure Cloro in `config/librarium.php`, then select `meta-ai` with `->only(['meta-ai'])`:

```php
'engines' => ['meta-ai' => ['collector' => 'cloro', 'options' => ['country' => 'US']]],
```

Choose live per request with `->options(['meta-ai' => ['priority' => 'live']])`. For ordinary Bing web results, use `->only(['bing'])`; it pins the US, returns organic results in one synchronous call, and has no source options. For Cloro on `google`, configure `sources.google.collector` as `cloro` and `sources.google.options.country` for web or `vertical: news`.

### SerpBase: Google AI Mode

Set `services.serpbase.key`, configure `librarium.engines.google-ai-mode` with `collector => 'serpbase'`, and select `->only(['google-ai-mode'])`. Add `gl` (country, e.g. `us`) or `hl` (language, e.g. `en`) under that engine's `options`. There is no `priority` or pagination option. Each synchronous lookup costs [3 credits](https://serpbase.dev/docs/google_ai_mode). The Run does not report a USD charge; configure your plan's `credits` rate on `serpbase:google-ai-mode` in `ai-pricing.prices` for estimates.

Librarium includes citations only when SerpBase supplies them. Live checks returned no citations and exposed raw highlight markers; one answer also omitted important words. Use another collector when you need cited evidence or complete answer text.

## Firecrawl

Firecrawl search is built into core using Laravel HTTP. The optional `jkudish/laravel-ai-librarium-firecrawl` package retrieves AI answer-engine observations through a browser using SDK Interact or Agent and lets apps declare custom engines by URL. Recovery details live in private Run state; webhooks prompt a check, while polling retrieves the completed report.

Engine output is `observation: surface`, distinct from a research API answer and potentially different from a particular account. Preserve retrieval-service provenance and treat a shared service as correlated evidence.
