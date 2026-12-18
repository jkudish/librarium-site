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

`keenable` searches Keenable's own web index and reads `KEENABLE_API_KEY`. It returns up to 10 results with Keenable's Cards turned off, so every citation is a real page, and it reports each call's cost from Keenable's credits ($0.004 a credit). On its default data policy, Keenable logs the query, results, IP address, and user agent ([data privacy](https://docs.keenable.ai/data-privacy)).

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

SerpBase retrieves `google-ai-mode` in one synchronous call with no `priority` option. It reads `SERPBASE_API_KEY` and accepts optional `gl` and `hl`. A lookup costs 3 credits. Results include the answer and its cited pages, with `cost.reported: null`; set your `creditUsd` rate for a USD estimate.

An engine the configured service cannot retrieve is skipped with `no_collector`. `bing-ai-mode` is Bing's AI answer page (bing.com/copilotsearch), a different product from Copilot. Only Cloro retrieves `bing-ai-mode` and `meta-ai`. The `bing` research source returns Bing web results through Cloro, reads `CLORO_API_KEY`, and makes one synchronous call. The PHP package can also use the Firecrawl browser adapter.

DataForSEO and Cloro take a `priority` engine option: `standard` (default) submits a queued provider task that the Run finishes later, even at quick depth; `live` makes one synchronous call. Cloro observes each answer in a logged-out browser session, so it reports no model choice, and it deletes finished tasks 24 hours after submission: a `standard` result not retrieved by then fails. Cloro bills in credits, not USD, so its results carry `cost.reported: null`; the credits charged stay in the stored evidence, together with extras such as ChatGPT brand entities.

Cloro's `chatgpt`, `gemini-app`, `bing-ai-mode`, and `meta-ai` accept a `state` option, a two-letter US state code that requires `country: "US"`. A `standard` task asks Cloro to deliver within the request timeout (1 to 1,440 minutes), and a task Cloro drops at that deadline fails as a timeout. When an engine declines to answer a prompt, Cloro returns `PROMPT_REFUSED` and Librarium reports a non-retryable `invalid_request` error, so rephrase the prompt instead of retrying.

When ChatGPT or Meta AI reports web search queries, the result carries them as `search_queries`. If the field is absent, no web queries were reported; the engine may still have searched. Meta AI's local place lookups (`mapSearchQueries`) are excluded, so an answer based only on those lookups has no `search_queries`.

Multiple engines can use the same service. Their results use `observation: surface`, distinct from research API output. Retrieved observations may differ from a user's account, location, or subscription.

## Costs and credentials

`setup --check` checks credentials offline, not authentication. Queries and selected options are sent to your sources. See [costs and limits](/docs/costs-and-limits) before paid research.
