using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace TodoApi.Json;

// SQLite does not preserve DateTimeKind, so timestamps read back as "Unspecified"
// and would serialize without a 'Z'. Every timestamp in this app is UTC, so we
// always write it as UTC with a trailing 'Z' for a consistent API contract.
// Registered for DateTime; System.Text.Json reuses it for DateTime? automatically.
public sealed class UtcDateTimeJsonConverter : JsonConverter<DateTime>
{
    public override DateTime Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
        => reader.GetDateTime();

    public override void Write(Utf8JsonWriter writer, DateTime value, JsonSerializerOptions options)
    {
        var utc = value.Kind == DateTimeKind.Unspecified
            ? DateTime.SpecifyKind(value, DateTimeKind.Utc)
            : value.ToUniversalTime();
        writer.WriteStringValue(utc.ToString("yyyy-MM-ddTHH:mm:ss.fffffffZ", CultureInfo.InvariantCulture));
    }
}
