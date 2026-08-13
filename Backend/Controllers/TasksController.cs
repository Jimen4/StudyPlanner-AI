using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudyPlanner.API.Data;
using StudyPlanner.API.DTOs;
using StudyPlanner.API.Models;

namespace StudyPlanner.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TasksController : ControllerBase
    {
        private readonly StudyPlannerDbContext _context;

        public TasksController(StudyPlannerDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = GetUserId();
            var tasks = await _context.Tasks
                .Include(t => t.Subject)
                .Where(t => t.UserId == userId)
                .OrderBy(t => t.IsCompleted)
                .ThenBy(t => t.DueDate)
                .ToListAsync();
            return Ok(tasks);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var userId = GetUserId();
            var task = await _context.Tasks
                .Include(t => t.Subject)
                .FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
            if (task == null) return NotFound();
            return Ok(task);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateTaskDto dto)
        {
            var userId = GetUserId();
            var task = new TaskItem
            {
                UserId = userId,
                SubjectId = dto.SubjectId,
                Title = dto.Title,
                Description = dto.Description,
                DueDate = dto.DueDate,
                Priority = dto.Priority,
                EstimatedHours = dto.EstimatedHours,
                IsCompleted = false
            };

            _context.Tasks.Add(task);

            // Auto-generate notification for high priority tasks
            if (dto.Priority == "Alta")
            {
                _context.Notifications.Add(new NotificationItem
                {
                    UserId = userId,
                    Title = $"Tarea Urgente: {dto.Title}",
                    Message = $"Recuerda entregar esta tarea antes del {dto.DueDate:dd/MM/yyyy HH:mm}.",
                    Type = "Task",
                    DateScheduled = DateTime.UtcNow
                });
            }

            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = task.Id }, task);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateTaskDto dto)
        {
            var userId = GetUserId();
            var task = await _context.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
            if (task == null) return NotFound();

            task.Title = dto.Title;
            task.Description = dto.Description;
            task.SubjectId = dto.SubjectId;
            task.DueDate = dto.DueDate;
            task.Priority = dto.Priority;
            task.EstimatedHours = dto.EstimatedHours;

            await _context.SaveChangesAsync();
            return Ok(task);
        }

        [HttpPatch("{id}/toggle")]
        public async Task<IActionResult> ToggleComplete(int id)
        {
            var userId = GetUserId();
            var task = await _context.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
            if (task == null) return NotFound();

            task.IsCompleted = !task.IsCompleted;
            await _context.SaveChangesAsync();
            return Ok(task);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = GetUserId();
            var task = await _context.Tasks.FirstOrDefaultAsync(t => t.Id == id && t.UserId == userId);
            if (task == null) return NotFound();

            _context.Tasks.Remove(task);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
