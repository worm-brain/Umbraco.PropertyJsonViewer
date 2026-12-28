# 0007 Tell Library element properties from block properties by the workspace

Status: accepted (2026-12-11). Amends [0003](0003-tell-document-properties-from-block-properties.md).

## Context

Umbraco 19 adds reusable Library elements, edited in their own workspace in the Library section. Their property
dataset (`UmbElementWorkspacePropertyDatasetContext`) reports the entity type `element`, the same as a property
inside a block (ADR 0003). With ADR 0003's rule alone, the drawer told a user editing a Library element that the
property was "inside a block", which is wrong: a Library element stores its values under its own key, not
inside a block property.

## Decision

The property action also reads the nearest `UMB_WORKSPACE_CONTEXT` and classifies the property by its owner
(`property-owner.ts`):

- dataset entity type `document`: a document property, with the Editor, Stored and Diff tabs;
- dataset entity type `element`, and the nearest workspace edits the same entity (entity type `element` and the
  same key): a Library element property;
- any other `element` dataset: a property inside a block (inline, the workspace is the document's or the Library
  element's, with another key; in the block modal it is the block workspace, entity type `block`);
- anything else: another entity, such as media.

A Library element property gets the Editor tab and a message that stored values can only be read for document
properties. Stored and Diff support for Library elements would need a new endpoint that reads elements; it is
out of scope until someone asks for it.

## Consequences

- The check uses only what 17.0 already has (`UMB_WORKSPACE_CONTEXT`, `getEntityType`, and `getUnique` read
  structurally), so one bundle still serves every major; on 17 and 18 no workspace has the entity type `element`.
- The 19 sample site seeds a Library element, and the e2e suite checks its drawer on 19.
