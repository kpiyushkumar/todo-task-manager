using System.Net;
using System.Net.Http.Json;

namespace TodoApi.Tests;

// End-to-end tests through the HTTP pipeline: routing, validation, and JSON.
public class TasksApiTests : IClassFixture<TodoApiFactory>
{
    private readonly HttpClient _client;

    public TasksApiTests(TodoApiFactory factory)
    {
        factory.ResetDatabase();
        _client = factory.CreateClient();
    }

    private sealed record TaskDto(
        int Id, string Title, string? Description, string Status,
        string Priority, string? DueDate, string CreatedAt, string UpdatedAt);

    private async Task<TaskDto> CreateAsync(string title, string priority = "Medium")
    {
        var res = await _client.PostAsJsonAsync("/api/tasks", new { title, priority });
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<TaskDto>())!;
    }

    [Fact]
    public async Task Post_creates_task_with_todo_status_and_utc_timestamp()
    {
        var res = await _client.PostAsJsonAsync("/api/tasks", new { title = "Write tests", priority = "High" });

        Assert.Equal(HttpStatusCode.Created, res.StatusCode);
        var task = await res.Content.ReadFromJsonAsync<TaskDto>();
        Assert.Equal("Write tests", task!.Title);
        Assert.Equal("Todo", task.Status);
        Assert.Equal("High", task.Priority);
        Assert.EndsWith("Z", task.CreatedAt); // timestamps serialize as UTC
    }

    [Fact]
    public async Task Post_with_blank_title_returns_400()
    {
        var res = await _client.PostAsJsonAsync("/api/tasks", new { title = "" });
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }

    [Fact]
    public async Task Get_lists_tasks_and_filters_by_status()
    {
        await CreateAsync("A");
        var b = await CreateAsync("B");
        await _client.PutAsJsonAsync($"/api/tasks/{b.Id}",
            new { title = "B", status = "Done", priority = "Medium" });

        var all = await _client.GetFromJsonAsync<List<TaskDto>>("/api/tasks");
        Assert.Equal(2, all!.Count);

        var done = await _client.GetFromJsonAsync<List<TaskDto>>("/api/tasks?status=Done");
        Assert.Single(done!);
        Assert.Equal("B", done![0].Title);
    }

    [Fact]
    public async Task Put_updates_fields()
    {
        var task = await CreateAsync("old");

        var res = await _client.PutAsJsonAsync($"/api/tasks/{task.Id}",
            new { title = "new", status = "InProgress", priority = "Low" });

        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var updated = await res.Content.ReadFromJsonAsync<TaskDto>();
        Assert.Equal("new", updated!.Title);
        Assert.Equal("InProgress", updated.Status);
        Assert.Equal("Low", updated.Priority);
    }

    [Fact]
    public async Task Put_nonexistent_returns_404()
    {
        var res = await _client.PutAsJsonAsync("/api/tasks/999",
            new { title = "x", status = "Todo", priority = "Low" });
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }

    [Fact]
    public async Task Delete_removes_task_then_returns_404()
    {
        var task = await CreateAsync("temp");

        var first = await _client.DeleteAsync($"/api/tasks/{task.Id}");
        var second = await _client.DeleteAsync($"/api/tasks/{task.Id}");

        Assert.Equal(HttpStatusCode.NoContent, first.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, second.StatusCode);
    }
}
