using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using TodoApi.Data;
using TodoApi.Json;
using TodoApi.Services;

var builder = WebApplication.CreateBuilder(args);

const string CorsPolicy = "AllowFrontend";

// Controllers, with enums serialized as strings ("Todo", "High") for a readable API.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
        options.JsonSerializerOptions.Converters.Add(new UtcDateTimeJsonConverter());
    });

builder.Services.AddDbContext<TodoDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("Default") ?? "Data Source=todo.db"));

builder.Services.AddScoped<ITaskService, TaskService>();
builder.Services.AddSingleton<TimeProvider>(TimeProvider.System);

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();

builder.Services.AddCors(options =>
    options.AddPolicy(CorsPolicy, policy =>
    {
        if (builder.Environment.IsDevelopment())
        {
            // Allow any localhost port so the Vite dev server works even when it
            // picks a different port (5173, 5174, 5175, ...). Uri.TryCreate avoids
            // throwing on a malformed or null Origin header.
            policy.SetIsOriginAllowed(origin =>
                      Uri.TryCreate(origin, UriKind.Absolute, out var uri) && uri.IsLoopback)
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        }
        else
        {
            // In production, restrict to explicitly configured origins.
            var origins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
                          ?? ["http://localhost:5173"];
            policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod();
        }
    }));

var app = builder.Build();

// Create the SQLite schema on first run. Production would use EF Core migrations instead.
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
    db.Database.EnsureCreated();
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();              // OpenAPI document at /openapi/v1.json
    app.MapScalarApiReference();   // API explorer UI at /scalar/v1
}
else
{
    app.UseExceptionHandler();     // ProblemDetails response for unhandled errors
}

app.UseCors(CorsPolicy);
app.MapControllers();

app.Run();

// Exposed so integration tests could boot the app via WebApplicationFactory.
public partial class Program { }
