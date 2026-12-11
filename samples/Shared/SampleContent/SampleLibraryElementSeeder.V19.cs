#if UMBRACO_19
using Umbraco.Cms.Core;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;
using Umbraco.Cms.Core.Events;
using Umbraco.Cms.Core.Models;
using Umbraco.Cms.Core.Models.ContentEditing;
using Umbraco.Cms.Core.Notifications;
using Umbraco.Cms.Core.Services;
using Umbraco.Cms.Core.Services.OperationStatus;
using Umbraco.Cms.Core.Strings;

namespace PropertyJsonViewer.Samples.SampleContent;

/// <summary>
/// Seeds an Umbraco 19 sample site with a reusable Library element, so the e2e suite can check what the drawer
/// says for a property that belongs to one (ADR 0007). Runs once: it does nothing when the element type exists.
/// </summary>
/// <remarks>
/// Library elements are new in Umbraco 19. Their property datasets report the entity type <c>element</c>, the
/// same as a property inside a block, which is why the drawer has to tell the two apart. Keys are fixed so the
/// e2e suite can open the element by key.
/// </remarks>
public sealed class SampleLibraryElementSeeder(
    IRuntimeState runtimeState,
    IContentTypeService contentTypeService,
    IDataTypeService dataTypeService,
    IElementEditingService elementEditingService,
    IShortStringHelper shortStringHelper
) : INotificationAsyncHandler<UmbracoApplicationStartedNotification>
{
    /// <summary>Key of the seeded "Library text" element.</summary>
    public static readonly Guid LibraryElementKey = new("5a1d9c61-8f0e-4d3c-9b8a-2f7f0d0c1a09");

    private static readonly Guid LibraryElementTypeKey = new(
        "5a1d9c61-8f0e-4d3c-9b8a-2f7f0d0c1a08"
    );

    /// <inheritdoc />
    public async Task HandleAsync(
        UmbracoApplicationStartedNotification notification,
        CancellationToken cancellationToken
    )
    {
        if (
            runtimeState.Level != RuntimeLevel.Run
            || contentTypeService.Get(LibraryElementTypeKey) is not null
        )
        {
            return;
        }

        Guid user = Constants.Security.SuperUserKey;
        IDataType textstring = await dataTypeService.GetAsync(
            Constants.DataTypes.Guids.TextstringGuid
        ) ?? throw new InvalidOperationException("The default Textstring data type is missing.");

        // An element type that may be created in the Library section.
        var elementType = new ContentType(shortStringHelper, Constants.System.Root)
        {
            Key = LibraryElementTypeKey,
            Alias = "pjvLibraryText",
            Name = "Library text",
            Icon = "icon-document",
            IsElement = true,
            AllowedInLibrary = true,
        };
        elementType.AddPropertyType(
            new PropertyType(shortStringHelper, textstring, "title") { Name = "Title" },
            "content",
            "Content"
        );
        await contentTypeService.CreateAsync(elementType, user);

        Attempt<ElementCreateResult, ContentEditingOperationStatus> created =
            await elementEditingService.CreateAsync(
                new ElementCreateModel
                {
                    Key = LibraryElementKey,
                    ContentTypeKey = LibraryElementTypeKey,
                    Variants = [new VariantModel { Name = "Library text" }],
                    Properties =
                    [
                        new PropertyValueModel
                        {
                            Alias = "title",
                            Value = "A title in a Library element",
                        },
                    ],
                },
                user
            );
        if (!created.Success)
        {
            throw new InvalidOperationException(
                $"Could not create the Library element: {created.Status}."
            );
        }
    }
}

/// <summary>Registers <see cref="SampleLibraryElementSeeder"/> (Umbraco 19 only).</summary>
public sealed class SampleLibraryElementComposer : IComposer
{
    /// <inheritdoc />
    public void Compose(IUmbracoBuilder builder) =>
        builder.AddNotificationAsyncHandler<
            UmbracoApplicationStartedNotification,
            SampleLibraryElementSeeder
        >();
}
#endif
