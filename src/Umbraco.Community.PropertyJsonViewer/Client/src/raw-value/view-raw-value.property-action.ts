import { umbOpenModal } from "@umbraco-cms/backoffice/modal";
import { UMB_PROPERTY_CONTEXT, UMB_PROPERTY_DATASET_CONTEXT } from "@umbraco-cms/backoffice/property";
import { UmbPropertyActionBase } from "@umbraco-cms/backoffice/property-action";
import type { MetaPropertyActionDefaultKind } from "@umbraco-cms/backoffice/property-action";
import { UMB_WORKSPACE_CONTEXT, type UmbWorkspaceContext } from "@umbraco-cms/backoffice/workspace";
import { propertyOwner, type OwnerEntity } from "./property-owner.js";
import { RAW_VALUE_MODAL, type RawValueModalData } from "./raw-value-modal.token.js";

/** Opens the raw value drawer for the property whose "..." menu it sits in. */
export class ViewRawValuePropertyAction extends UmbPropertyActionBase<MetaPropertyActionDefaultKind> {
  override async execute(): Promise<void> {
    const property = await this.getContext(UMB_PROPERTY_CONTEXT);
    const dataset = await this.getContext(UMB_PROPERTY_DATASET_CONTEXT);
    if (!property || !dataset) {
      throw new Error("The View raw value action needs a property and a property dataset context.");
    }

    const editorManifest = property.getEditorManifest();
    const variantId = property.getVariantId();
    const unique = dataset.getUnique() ?? null;
    // The nearest workspace tells a Library element's own property from a property inside a block (ADR 0007).
    // There may be none (a property outside any workspace), so a failed lookup is not an error.
    const workspace = await this.getContext(UMB_WORKSPACE_CONTEXT).catch(() => undefined);
    const data: RawValueModalData = {
      propertyLabel: property.getLabel() ?? "",
      propertyAlias: property.getAlias() ?? "",
      culture: variantId?.culture ?? null,
      segment: variantId?.segment ?? null,
      editorUiAlias: editorManifest?.alias ?? "",
      editorSchemaAlias: editorManifest?.meta.propertyEditorSchemaAlias,
      owner: propertyOwner({ entityType: dataset.getEntityType(), unique }, workspaceEntity(workspace)),
      unique,
    };

    // The modal rejects when it is closed without submitting, which is the only way this drawer closes.
    await umbOpenModal(this, RAW_VALUE_MODAL, { data }).catch(() => undefined);
  }
}

/**
 * The entity a workspace edits. `getUnique` is not on the base workspace context type, so it is read
 * structurally; every entity workspace (document, block, element) has it.
 *
 * @param workspace - The nearest workspace context, if any.
 * @returns Its entity type and key, or undefined when there is no workspace.
 */
function workspaceEntity(workspace: UmbWorkspaceContext | undefined): OwnerEntity | undefined {
  if (!workspace) return undefined;
  const getUnique = (workspace as Partial<{ getUnique(): string | null | undefined }>).getUnique;
  return { entityType: workspace.getEntityType(), unique: getUnique?.call(workspace) ?? null };
}

export { ViewRawValuePropertyAction as api };
