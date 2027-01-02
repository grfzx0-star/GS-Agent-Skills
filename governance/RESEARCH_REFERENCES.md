# Research References

Curated external material relevant to the architecture, security, and governance of AI agents. These sources are learning and comparison references only; they do not define repository policy, grant authorization, or establish verified behavior in this repository.

## AI agent architecture: model, instructions, tools, memory, loop, and guardrails

- **Title:** [Anatomy of an AI Agent: Model, Instructions, Tools, Memory, Loop and Guardrails](https://medium.com/@kotsbtechcdac/anatomy-of-an-ai-agent-model-instructions-tools-memory-loop-and-guardrails-19650012c005)
- **Publisher:** Medium, publication/account `@kotsbtechcdac`
- **Reference type:** Conceptual architecture overview
- **Topics:** Model responsibilities; instruction hierarchy; tool integration; memory; orchestration loop; guardrails.
- **Why it is relevant:** Provides a compact component-level model for discussing an agent as a system rather than as an LLM alone. It is useful as a shared vocabulary when reviewing agent architecture and control boundaries.
- **Governance application:** Treat tool access as an explicit capability boundary; enforce sensitive restrictions outside model instructions; require human approval for consequential or irreversible operations; verify tool outcomes against observable evidence; and bound execution through explicit limits and stop conditions.
- **Review note:** These governance applications are engineering recommendations for this repository, not claims that the article implements or proves those controls. Validate any technical claim against primary documentation or source code before adopting it.
- **Status:** Reference recorded; no skill behavior or implementation change implied.

## AI research platforms and primary technical sources

This directory is a curated starting set, not an exhaustive catalogue. Product features, access tiers, model availability, and documentation URLs can change; verify them at the linked primary source before relying on them.

### 1. Deep research and AI-assisted web search

| Platform | Best use | Primary source |
| --- | --- | --- |
| ChatGPT Deep Research | Multi-step web research, source comparison, cited reports, and research constrained to selected websites or connected apps. | [OpenAI Help — Deep research](https://help.openai.com/en/articles/10500283-deep-research-in-chatgpt) |
| Claude Research | Iterative web research that branches into follow-up searches; can use supported connected tools depending on client and configuration. | [Claude Help — Use Research](https://support.claude.com/en/articles/11088861-use-research-on-claude) |
| Gemini Deep Research | Real-time research using Google Search by default, with optional additional sources such as Drive, Gmail, uploaded files, and NotebookLM notebooks. | [Gemini Apps Help — Deep Research](https://support.google.com/gemini/answer/15719111?hl=en) |
| Perplexity | Web answers with visible citations and a Deep Research workflow for broader reports. | [Perplexity Search](https://www.perplexity.ai/en-GB/hub/products/search) |
| Exa | Semantic and keyword web retrieval, page extraction, and agent-oriented multi-step research APIs. | [Exa Search API](https://exa.ai/docs/search/quickstart) · [Exa Agent/API FAQ](https://exa.ai/docs/admin/faqs) |
| Tavily | Search, extraction, crawling, mapping, and cited research designed for AI agents. | [Tavily Documentation](https://docs.tavily.com/) |

### 2. Major AI labs and developer platforms

| Organization / platform | Best use | Primary source |
| --- | --- | --- |
| OpenAI | Model/API documentation, Responses API, Agents SDK, tools, structured outputs, and evaluation workflows. | [OpenAI API Docs](https://developers.openai.com/api/docs) |
| Anthropic / Claude | Claude API, SDKs, tool use, web search, MCP connectivity, and managed agents. | [Claude Platform Docs](https://platform.claude.com/docs/en/api/overview) · [Web Search Tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool) |
| Google AI / Gemini | Gemini models, AI Studio, API experimentation, multimodal tools, and agent development. | [Google AI Studio](https://aistudio.google.com/) · [Get Started](https://aistudio.google.com/docs/get-started) |
| Google DeepMind | Primary research, model announcements, technical reports, and AI research programmes. | [Google DeepMind](https://deepmind.google/) |
| Google Gemini Deep Research (developer) | Programmatic long-horizon research workflows, including supported tools and custom sources. | [Google Deep Research announcement](https://blog.google/innovation-and-ai/models-and-research/gemini-models/next-generation-gemini-deep-research/) |

### 3. GitHub, open-source models, and code discovery

| Platform | Best use | Primary source |
| --- | --- | --- |
| GitHub Search | Discover repositories, developers, issues, discussions, and commits. | [GitHub Search Docs](https://docs.github.com/en/search-github/getting-started-with-searching-on-github) |
| GitHub Code Search | Search source code with code-aware syntax, qualifiers, regular expressions, and symbol navigation. Requires sign-in for code search. | [GitHub Code Search](https://docs.github.com/en/search-github/github-code-search/about-github-code-search) |
| Hugging Face Hub | Discover models, datasets, Spaces, model cards, and open-source ML tooling. Check each artefact's licence and model card independently. | [Hugging Face Hub Docs](https://huggingface.co/docs/hub/index) |
| Exa MCP Server | Connect compatible AI agents to Exa search, page retrieval, and research capabilities. | [exa-labs/exa-mcp-server](https://github.com/exa-labs/exa-mcp-server) |

### 4. Academic research and scientific literature

| Platform | Best use | Primary source |
| --- | --- | --- |
| arXiv | Find preprints in AI, machine learning, computer science, and related fields. Preprints are not automatically peer-reviewed. | [arXiv](https://arxiv.org/) |
| Google Scholar | Broad scholarly discovery and citation chaining across disciplines. Verify publication venue and peer-review status separately. | [Google Scholar](https://scholar.google.com/) |
| Semantic Scholar | AI-assisted scholarly discovery, paper recommendations, and citation relationships. | [Semantic Scholar](https://www.semanticscholar.org/) · [FAQ](https://webflow.semanticscholar.org/faq) |
| Papers with Code | Find research papers alongside implementations, datasets, and benchmark context. Check repository activity and reproduction details. | [Papers with Code](https://paperswithcode.com/) |

### 5. Model evaluation and comparison

| Resource | Best use | Important qualification |
| --- | --- | --- |
| Chatbot Arena / Arena | Human-preference comparisons through pairwise model evaluations. | Preference rankings are one signal; they do not establish correctness, security, or suitability for a particular workload. [Arena](https://arena.ai/) |
| Stanford HELM | Reproducible, multi-scenario model evaluation and leaderboards. | HELM entered maintenance mode on 1 June 2026; check its maintenance notice and leaderboard dates before treating results as current. [HELM](https://crfm.stanford.edu/helm/) · [Project repository](https://github.com/stanford-crfm/helm) |

### 6. AI security, risk, and governance

| Resource | Best use | Primary source |
| --- | --- | --- |
| NIST AI RMF | Risk-management framework for trustworthy AI design, development, deployment, use, and evaluation. | [NIST AI RMF](https://www.nist.gov/itl/ai-risk-management-framework) |
| NIST Generative AI Profile | Risk guidance focused on generative AI systems. | [NIST AI 600-1](https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence) |
| OWASP AISVS | Testable, vendor-neutral security requirements for AI-enabled systems across their lifecycle, including agent orchestration. | [OWASP AISVS](https://owasp.github.io/www-project-artificial-intelligence-security-verification-standard-aisvs-docs/) |
| ISO/IEC 42001 | International management-system standard for organizational AI governance. | [ISO/IEC 42001](https://www.iso.org/standard/42001) |

## Research method and source-quality rules

1. Start with primary vendor documentation, official repositories, standards bodies, and original research papers.
2. Use independent technical sources and community discussions to identify counter-evidence, implementation experience, and failure modes—not as substitutes for primary evidence.
3. For every important claim, record the source URL, publication or update date when available, the exact product/model/version, and the evidence supporting the claim.
4. Distinguish product documentation, marketing claims, benchmark results, peer-reviewed research, preprints, and community opinion.
5. Check model/version, benchmark methodology, dataset, licence, access tier, and evaluation date before comparing results.
6. Treat search-engine summaries and AI-generated answers as discovery aids. Open and verify the underlying source before citing a factual conclusion.
7. Do not infer that a listed service is free, open-source, privacy-preserving, or available in every region. Verify current terms and access conditions.

**Curation status:** Initial research directory, based on official documentation and primary sources checked on 2027-01-02. It is not an endorsement or a claim that every service has been independently benchmarked.
