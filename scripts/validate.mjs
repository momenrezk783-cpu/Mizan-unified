import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

// The OpenAPI document is written in JSON syntax, which is valid YAML 1.2.
const api = JSON.parse(await read("contracts/commercial-api.yaml"));
const documents = { "commercial-api.yaml": api };
for (const name of (await readdir(new URL("contracts/", root))).sort()) {
  if (name.endsWith(".json") && !name.includes("fixtures")) {
    documents[name] = JSON.parse(await read("contracts/" + name));
  }
}

// 1. Every $ref resolves, inside its own document or to a sibling contract file.
let refs = 0;
for (const [name, document] of Object.entries(documents)) {
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    if (typeof node.$ref === "string") {
      refs += 1;
      const [file, pointer = ""] = node.$ref.split("#");
      const target = file ? documents[file.replace(/^\.\//u, "")] : document;
      assert.ok(target, `${name}: $ref ${node.$ref} names an unknown document`);
      let value = target;
      for (const part of pointer.split("/").filter(Boolean)) {
        value = value?.[part.replaceAll("~1", "/").replaceAll("~0", "~")];
      }
      assert.notEqual(value, undefined, `${name}: $ref ${node.$ref} does not resolve`);
    }
    for (const value of Object.values(node)) walk(value);
  };
  walk(document);
}

// 2. The OpenAPI operation surface stays honest.
const operations = Object.entries(api.paths).flatMap(([path, item]) =>
  Object.entries(item).map(([method, operation]) => ({ path, method, operation })));
const ids = operations.map(({ operation }) => operation.operationId);
assert.ok(operations.length > 0, "the API declares operations");
assert.equal(new Set(ids).size, ids.length, "operationIds are unique");
for (const { path, method, operation } of operations) {
  const label = `${method.toUpperCase()} ${path}`;
  assert.ok(operation.responses && Object.keys(operation.responses).length, `${label} declares responses`);
  for (const code of ["400", "401", "403", "409", "429", "503"]) {
    assert.ok(operation.responses[code], `${label} declares the shared ${code} error`);
  }
  assert.ok(operation.security?.length, `${label} declares security`);
  for (const requirement of operation.security) {
    for (const scheme of Object.keys(requirement)) {
      assert.ok(api.components.securitySchemes[scheme], `${label} uses undeclared scheme ${scheme}`);
    }
  }
}

// 3. Every JSON Schema compiles, and the Glass Box v2 fixtures match it.
const ajv = new Ajv2020({ allErrors: true });
addFormats(ajv);
const validators = {};
for (const [name, document] of Object.entries(documents)) {
  if (name.endsWith(".json")) validators[name] = ajv.compile(document);
}
const fixtures = JSON.parse(await read("contracts/glassbox-operations-v2.fixtures.json"));
const validateV2 = validators["glassbox-operations-v2.schema.json"];
for (const { name, valid, event } of fixtures.schema) {
  const outcome = validateV2(event);
  assert.equal(outcome, valid, `schema fixture "${name}" should be ${valid ? "valid" : "invalid"}: ${ajv.errorsText(validateV2.errors)}`);
}
for (const { name, event, resolved_tenant_id, authorized } of fixtures.authorization) {
  assert.equal(authorized, resolved_tenant_id === event.tenant_id, `authorization fixture "${name}" disagrees with its tenant mapping`);
}

console.log(`Contracts valid: ${Object.keys(documents).length} documents, ${refs} $refs, ${operations.length} operations, ` +
  `${fixtures.schema.length} schema fixtures, ${fixtures.authorization.length} authorization fixtures.`);
