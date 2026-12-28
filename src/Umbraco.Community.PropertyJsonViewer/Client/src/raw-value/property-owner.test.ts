import { describe, expect, it } from "vitest";
import { propertyOwner } from "./property-owner.js";

const documentWorkspace = { entityType: "document", unique: "doc-1" };

describe("propertyOwner", () => {
  it("is document for a document property", () => {
    expect(propertyOwner({ entityType: "document", unique: "doc-1" }, documentWorkspace)).toBe("document");
  });

  it("is block for a block edited inline in a document", () => {
    expect(propertyOwner({ entityType: "element", unique: "block-1" }, documentWorkspace)).toBe("block");
  });

  it("is block for a block edited in the block workspace", () => {
    expect(
      propertyOwner({ entityType: "element", unique: "block-1" }, { entityType: "block", unique: "block-1" }),
    ).toBe("block");
  });

  it("is library-element for a property in the Library element's own workspace", () => {
    expect(
      propertyOwner({ entityType: "element", unique: "element-1" }, { entityType: "element", unique: "element-1" }),
    ).toBe("library-element");
  });

  it("is block for a block edited inline inside a Library element", () => {
    expect(
      propertyOwner({ entityType: "element", unique: "block-1" }, { entityType: "element", unique: "element-1" }),
    ).toBe("block");
  });

  it("is block when there is no workspace to compare with", () => {
    expect(propertyOwner({ entityType: "element", unique: "block-1" }, undefined)).toBe("block");
  });

  it("is other for a media property", () => {
    expect(propertyOwner({ entityType: "media", unique: "media-1" }, { entityType: "media", unique: "media-1" })).toBe(
      "other",
    );
  });
});
