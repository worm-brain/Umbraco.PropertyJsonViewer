#if UMBRACO_19
namespace PropertyJsonViewer.Samples.SampleContent;

public sealed partial class SampleContentSeeder
{
    // Umbraco 19 gives each block layout item a key of its own, because a reusable Library element can appear
    // more than once in one layout, so the content key no longer identifies the item.
    private static partial string BlockLayoutItem() =>
        $$"""{ "key": "{{BlockLayoutKey}}", "contentKey": "{{BlockContentKey}}" }""";
}
#endif
