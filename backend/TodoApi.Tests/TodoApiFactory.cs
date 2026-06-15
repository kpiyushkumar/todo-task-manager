using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using TodoApi.Data;

namespace TodoApi.Tests;

// Boots the real API in-process against an in-memory SQLite database. Using the
// same provider as production (SQLite) avoids the "two providers" conflict and
// exercises real SQL behavior. Tests then go through the full HTTP pipeline.
public class TodoApiFactory : WebApplicationFactory<Program>
{
    // Held open for the factory's lifetime; an in-memory SQLite db exists only
    // while a connection to it is open.
    private readonly SqliteConnection _connection = new("DataSource=:memory:");

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        _connection.Open();

        builder.ConfigureServices(services =>
        {
            var descriptor = services.SingleOrDefault(
                d => d.ServiceType == typeof(DbContextOptions<TodoDbContext>));
            if (descriptor is not null) services.Remove(descriptor);

            services.AddDbContext<TodoDbContext>(options => options.UseSqlite(_connection));
        });
    }

    // Clears data so each test starts clean (the test class constructor runs per test).
    public void ResetDatabase()
    {
        using var scope = Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<TodoDbContext>();
        db.Database.EnsureCreated();
        db.Tasks.RemoveRange(db.Tasks);
        db.SaveChanges();
    }

    protected override void Dispose(bool disposing)
    {
        base.Dispose(disposing);
        if (disposing) _connection.Dispose();
    }
}
