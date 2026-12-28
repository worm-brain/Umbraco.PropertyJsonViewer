/**
 * What a property belongs to, which decides whether it has a stored value of its own (ADR 0003, ADR 0007):
 *
 * - `document`: a document property, stored under the document; the only owner with Stored and Diff tabs.
 * - `block`: a property inside a block, stored inside the parent block property's value.
 * - `library-element`: a property of a reusable Library element (Umbraco 19), stored under the element.
 * - `other`: anything else, such as a media or member property.
 */
export type PropertyOwner = "document" | "block" | "library-element" | "other";

/** An entity as a property dataset or a workspace context reports it. */
export interface OwnerEntity {
  /** The entity type, for example `document` or `element`. */
  entityType: string;
  /** The entity's key, or null when it has none (yet). */
  unique: string | null;
}

/**
 * Tells what a property belongs to from its nearest property dataset and its nearest workspace.
 *
 * A property inside a block and a property of a Library element both have a dataset of entity type `element`,
 * so the dataset alone cannot tell them apart. A Library element's properties sit directly in the element's own
 * workspace, which has the same entity type and key as the dataset. A block's properties do not: inline, the
 * workspace is the document's (or the Library element's, with a different key); in the block modal it is the
 * block workspace, whose entity type is `block`.
 *
 * @param dataset - The property's nearest property dataset.
 * @param workspace - The nearest workspace, or undefined when there is none.
 * @returns What the property belongs to.
 */
export function propertyOwner(dataset: OwnerEntity, workspace: OwnerEntity | undefined): PropertyOwner {
  if (dataset.entityType === "document") return "document";
  if (dataset.entityType !== "element") return "other";

  const isOwnWorkspace =
    workspace?.entityType === "element" && dataset.unique !== null && workspace.unique === dataset.unique;
  return isOwnWorkspace ? "library-element" : "block";
}
