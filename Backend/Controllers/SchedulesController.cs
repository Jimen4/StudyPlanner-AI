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
    public class SchedulesController : ControllerBase
    {
        private readonly StudyPlannerDbContext _context;

        public SchedulesController(StudyPlannerDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = GetUserId();
            var schedules = await _context.StudySchedules
                .Include(s => s.Subject)
                .Where(s => s.UserId == userId)
                .ToListAsync();
            return Ok(schedules);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateScheduleDto dto)
        {
            var userId = GetUserId();
            var schedule = new StudySchedule
            {
                UserId = userId,
                SubjectId = dto.SubjectId,
                DayOfWeek = dto.DayOfWeek,
                StartTime = dto.StartTime,
                EndTime = dto.EndTime,
                ActivityType = dto.ActivityType
            };

            _context.StudySchedules.Add(schedule);
            await _context.SaveChangesAsync();
            return Ok(schedule);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateScheduleDto dto)
        {
            var userId = GetUserId();
            var schedule = await _context.StudySchedules.FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId);
            if (schedule == null) return NotFound();

            schedule.SubjectId = dto.SubjectId;
            schedule.DayOfWeek = dto.DayOfWeek;
            schedule.StartTime = dto.StartTime;
            schedule.EndTime = dto.EndTime;
            schedule.ActivityType = dto.ActivityType;

            await _context.SaveChangesAsync();
            return Ok(schedule);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = GetUserId();
            var schedule = await _context.StudySchedules.FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId);
            if (schedule == null) return NotFound();

            _context.StudySchedules.Remove(schedule);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
