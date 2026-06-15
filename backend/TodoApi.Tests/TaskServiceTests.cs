using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.Dtos;
using TodoApi.Models;
using TodoApi.Services;

namespace TodoApi.Tests;

public class TaskServiceTests
{
    // Each test gets its own in-memory database so they stay isolated.
    private static TodoDbContext NewDb() =>
        new(new DbContextOptionsBuilder<TodoDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options);

    private static TaskService NewService(TodoDbContext db) => new(db, TimeProvider.System);

    [Fact]
    public async Task CreateAsync_persists_task_and_defaults_to_todo()
    {
        using var db = NewDb();
        var service = NewService(db);

        var result = await service.CreateAsync(new CreateTaskRequest
        {
            Title = "Write README",
            Priority = TaskPriority.High
        });

        Assert.True(result.Id > 0);
        Assert.Equal("Write README", result.Title);
        Assert.Equal(TaskItemStatus.Todo, result.Status);
        Assert.Equal(1, await db.Tasks.CountAsync());
    }

    [Fact]
    public async Task GetAsync_filters_by_status()
    {
        using var db = NewDb();
        var service = NewService(db);
        await service.CreateAsync(new CreateTaskRequest { Title = "A" });
        var b = await service.CreateAsync(new CreateTaskRequest { Title = "B" });
        await service.UpdateAsync(b.Id, new UpdateTaskRequest
        {
            Title = "B",
            Status = TaskItemStatus.Done,
            Priority = TaskPriority.Medium
        });

        var done = await service.GetAsync(TaskItemStatus.Done);

        Assert.Single(done);
        Assert.Equal("B", done[0].Title);
    }

    [Fact]
    public async Task GetAsync_orders_by_priority_descending()
    {
        using var db = NewDb();
        var service = NewService(db);
        await service.CreateAsync(new CreateTaskRequest { Title = "low", Priority = TaskPriority.Low });
        await service.CreateAsync(new CreateTaskRequest { Title = "high", Priority = TaskPriority.High });

        var all = await service.GetAsync(null);

        Assert.Equal("high", all[0].Title);
        Assert.Equal("low", all[1].Title);
    }

    [Fact]
    public async Task UpdateAsync_returns_null_when_task_missing()
    {
        using var db = NewDb();
        var service = NewService(db);

        var result = await service.UpdateAsync(999, new UpdateTaskRequest
        {
            Title = "x",
            Status = TaskItemStatus.Todo,
            Priority = TaskPriority.Low
        });

        Assert.Null(result);
    }

    [Fact]
    public async Task UpdateAsync_changes_fields()
    {
        using var db = NewDb();
        var service = NewService(db);
        var created = await service.CreateAsync(new CreateTaskRequest { Title = "old" });

        var updated = await service.UpdateAsync(created.Id, new UpdateTaskRequest
        {
            Title = "new",
            Status = TaskItemStatus.InProgress,
            Priority = TaskPriority.High
        });

        Assert.NotNull(updated);
        Assert.Equal("new", updated!.Title);
        Assert.Equal(TaskItemStatus.InProgress, updated.Status);
        Assert.Equal(TaskPriority.High, updated.Priority);
    }

    [Fact]
    public async Task DeleteAsync_removes_task_then_reports_false()
    {
        using var db = NewDb();
        var service = NewService(db);
        var created = await service.CreateAsync(new CreateTaskRequest { Title = "temp" });

        Assert.True(await service.DeleteAsync(created.Id));
        Assert.False(await service.DeleteAsync(created.Id));
        Assert.Equal(0, await db.Tasks.CountAsync());
    }
}
