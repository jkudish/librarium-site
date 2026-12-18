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

`keenable` reads `services.keenable.key` and returns up to 10 results from Keenable's own index with Cards turned off. Its results report Keenable's credits as the actual cost, at $0.004 a credit.

## AI answer engines chosen by name

ChatGPT (`chatgpt`), Gemini (`gemini-app`), Google AI Mode (`google-ai-mode`), Google AI Overview (`google-ai-overview`), Copilot (`copilot`), Bing AI Mode (`bing-ai-mode`), and Meta AI (`meta-ai`) return observations of consumer AI answers. Select them by name with `only()` or a saved group at quick depth.

SearchAPI is the default retrieval service and retrieves every engine except `bing-ai-mode` and `meta-ai`. DataForSEO retrieves `chatgpt`, `gemini-app`, and `google-ai-mode` with required location/language controls. Cloro retrieves `chatgpt`, `gemini-app`, `google-ai-mode`, `google-ai-overview`, `bing-ai-mode` (Bing's AI answer page, a different product from Copilot), and `meta-ai`; it does not retrieve `copilot`. An engine the configured service cannot retrieve is skipped with `no_collector`.

DataForSEO and Cloro take a `priority` option: `standard` (default) submits a provider task that supports recovery even at quick depth; `live` makes one synchronous call. Cloro reads `services.cloro.key`, needs an uppercase ISO `country`, observes answers in a logged-out browser session, and deletes finished tasks 24 hours after submission, so a `standard` result not retrieved by then fails. Cloro bills in credits, so results carry `cost.reported: null`; credits charged and extras such as ChatGPT brand entities stay in `$run->evidence()`. Set your plan's credit rate in laravel-ai-pricing for estimates.

Cloro's `chatgpt`, `gemini-app`, `bing-ai-mode`, and `meta-ai` accept a `state` option, a two-letter US state code that requires `country` `US`. A `standard` task asks Cloro to deliver within 1,440 minutes, because a later refresh can collect it until Cloro deletes it; a task Cloro drops at that deadline fails with `cloro.task_dropped`. When an engine declines a prompt, Cloro returns `PROMPT_REFUSED` and the Run fails with the non-retryable `cloro.prompt_refused`, so rephrase the prompt instead of retrying. The `bing` research source returns Bing web results through Cloro in one synchronous call.

When ChatGPT or Meta AI reports web search queries, the result carries them as `search_queries`. If the field is absent, no web queries were reported; the engine may still have searched. Meta AI's local place lookups (`mapSearchQueries`) are excluded, so an answer based only on those lookups has no `search_queries`.

Configure the retrieval service separately from the source name. Inspect the package reference for exact controls; account availability and paid acceptance are separate from offline support.

SerpBase retrieves `google-ai-mode` in one synchronous call with no `priority` option. It reads `services.serpbase.key` and accepts optional `gl` and `hl`. A lookup costs 3 credits. Results include the answer and its cited pages, with `cost.reported: null`; configure `serpbase:google-ai-mode` with your credit rate in laravel-ai-pricing for estimates.

```php
'engines' => ['collector' => 'cloro', 'options' => ['country' => 'US']],
'sources' => ['google' => ['collector' => 'cloro', 'options' => ['country' => 'US']]],
```

Choose `live` per request with `->options(['chatgpt' => ['priority' => 'live']])`. The `google` source's Cloro collector makes one synchronous call for web results and for `vertical: news`, which needs Serpbase or Cloro. The `serply` collector retrieves Google web results only and reads `services.serply.key`.

## Firecrawl

Firecrawl search is built into core using Laravel HTTP. The optional `jkudish/laravel-ai-librarium-firecrawl` package retrieves AI answer-engine observations through a browser using SDK Interact or Agent and lets apps declare custom engines by URL. Recovery details live in private Run state; webhooks prompt a check, while polling retrieves the completed report.

Engine output is `observation: surface`, distinct from a research API answer and potentially different from a particular account. Preserve retrieval-service provenance and treat a shared service as correlated evidence.
