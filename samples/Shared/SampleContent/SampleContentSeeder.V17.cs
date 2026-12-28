#if UMBRACO_17 || UMBRACO_18
namespace PropertyJsonViewer.Samples.SampleContent;

public sealed partial class SampleContentSeeder
{
    // Umbraco 17 and 18 store a block layout item as just its content key.
    private static partial string BlockLayoutItem() =>
        $$"""{ "contentKey": "{{BlockContentKey}}" }""";
}
#endif
