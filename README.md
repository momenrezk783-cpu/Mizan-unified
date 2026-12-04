# Mizan Unified — Commercial Contract v1 (proposal)
Status: draft for review; no runtime, deployment, credential, or price change.
  
## Scope
One Mizan identity and commercial experience across Voice, OS and AI Hub, with independent product runtimes, databases, secrets and usage limits. Glass Box is a shared tenant-visible capability, not the authority for execution or billing.

- [Commercial API](contracts/commercial-api.yaml): OpenAPI 3.1 (JSON syntax, valid YAML 1.2).
- [Entitlements](contracts/entitlements.schema.json): JSON Schema 2020-12.
- [Glass Box events](contracts/glassbox-events.schema.json): JSON Schema 2020-12.
- [Implementation and acceptance rules](contracts/implementation.md): normative invariants and tests.

Integrators should pin the approved commit/version; do not implement a second payment gateway or a second customer identity system. This repository is specification-only. Provider, deployment location, commercial prices, tax rules and Enterprise licensing are intentionally not fixed by this draft.
