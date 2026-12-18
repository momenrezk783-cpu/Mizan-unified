# Mizan Unified — Commercial Contract v1 (proposal)
Status: draft for review; no runtime, deployment, credential, or price change.
  
## Scope
One Mizan identity and commercial experience across Voice, OS and AI Hub, with independent product runtimes, databases, secrets and usage limits. Glass Box is a shared tenant-visible capability, not the authority for execution or billing.

- [Commercial API](contracts/commercial-api.yaml): OpenAPI 3.1 (JSON syntax, valid YAML 1.2).
- [Entitlements](contracts/entitlements.schema.json): JSON Schema 2020-12.
- [Glass Box events](contracts/glassbox-events.schema.json): JSON Schema 2020-12.
- [Glass Box operations v2](contracts/glassbox-operations-v2.md): the operation-event boundary ([schema](contracts/glassbox-operations-v2.schema.json), [fixtures](contracts/glassbox-operations-v2.fixtures.json)).
- [Shared capability v1](contracts/shared-capability-v1.md): the cross-product capability boundary ([reference policy](contracts/shared-capability-v1.mjs), [test](contracts/shared-capability-v1.test.mjs)).
- [Implementation and acceptance rules](contracts/implementation.md): normative invariants and tests.

Integrators should pin the approved commit/version; do not implement a second payment gateway or a second customer identity system. This repository is specification-only. Provider, deployment location, commercial prices, tax rules and Enterprise licensing are intentionally not fixed by this draft.

## Validate

Node 20 or later, and no network at test time:

```
npm ci
npm test
```

`npm test` resolves every `$ref`, checks the OpenAPI operation surface, compiles every JSON
Schema and runs the Glass Box v2 fixtures against theirs (valid ones must pass, invalid ones
must fail), then runs the shared capability test. CI runs the same command on every push.
