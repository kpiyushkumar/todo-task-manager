using Microsoft.EntityFrameworkCore;
using TodoApi.Data;
using TodoApi.Dtos;
using TodoApi.Models;

namespace TodoApi.Services;

// Business logic for tasks. Sits between the controller and the database
// so the controller stays thin and this logic is easy to unit test.
public class TaskService : ITaskService
{
    private readonly TodoDbContext _db;
    private readonly TimeProvider _clock;

    public TaskService(TodoDbContext db, TimeProvider clock)
    {
        _db = db;
        _clock = clock;
    }

    public async Task<IReadOnlyList<TaskResponse>> GetAsync(TaskItemStatus? status)
    {
        var query = _db.Tasks.AsQueryable();
        if (status is not null)
            query = query.Where(t => t.Status == status.Value);

        var items = await query.ToListAsync();

        // Sort in memory so priority orders by severity (High > Medium > Low),
        // not alphabetically by the text value stored in the database.
        return items
            .OrderByDescending(t => t.Priority)
            .ThenBy(t => t.DueDate ?? DateTime.MaxValue)
            .Select(TaskResponse.FromEntity)
            .ToList();
    }

    public async Task<TaskResponse> CreateAsync(CreateTaskRequest request)
    {
        var now = _clock.GetUtcNow().UtcDateTime;
        var task = new TaskItem
        {
            Title = request.Title.Trim(),
            Description = request.Description,
            Priority = request.Priority,
            DueDate = request.DueDate,
            Status = TaskItemStatus.Todo,
            CreatedAt = now,
            UpdatedAt = now
        };

        _db.Tasks.Add(task);
        await _db.SaveChangesAsync();
        return TaskResponse.FromEntity(task);
    }

    public async Task<TaskResponse?> UpdateAsync(int id, UpdateTaskRequest request)
    {
        var task = await _db.Tasks.FindAsync(id);
        if (task is null)
            return null;

        task.Title = request.Title.Trim();
        task.Description = request.Description;
        task.Status = request.Status;
        task.Priority = request.Priority;
        task.DueDate = request.DueDate;
        task.UpdatedAt = _clock.GetUtcNow().UtcDateTime;

        await _db.SaveChangesAsync();
        return TaskResponse.FromEntity(task);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var task = await _db.Tasks.FindAsync(id);
        if (task is null)
            return false;

        _db.Tasks.Remove(task);
        await _db.SaveChangesAsync();
        return true;
    }
}
