using TodoApi.Dtos;
using TodoApi.Models;

namespace TodoApi.Services;

public interface ITaskService
{
    Task<IReadOnlyList<TaskResponse>> GetAsync(TaskItemStatus? status);
    Task<TaskResponse> CreateAsync(CreateTaskRequest request);
    Task<TaskResponse?> UpdateAsync(int id, UpdateTaskRequest request);
    Task<bool> DeleteAsync(int id);
}
