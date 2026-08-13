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
    public class ExamsController : ControllerBase
    {
        private readonly StudyPlannerDbContext _context;

        public ExamsController(StudyPlannerDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = GetUserId();
            var exams = await _context.Exams
                .Include(e => e.Subject)
                .Where(e => e.UserId == userId)
                .OrderBy(e => e.ExamDate)
                .ToListAsync();
            return Ok(exams);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var userId = GetUserId();
            var exam = await _context.Exams
                .Include(e => e.Subject)
                .FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId);
            if (exam == null) return NotFound();
            return Ok(exam);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateExamDto dto)
        {
            var userId = GetUserId();
            var exam = new Exam
            {
                UserId = userId,
                SubjectId = dto.SubjectId,
                Title = dto.Title,
                ExamDate = dto.ExamDate,
                Location = dto.Location,
                WeightPercentage = dto.WeightPercentage
            };

            _context.Exams.Add(exam);

            // Auto-generate notification for upcoming exam
            _context.Notifications.Add(new NotificationItem
            {
                UserId = userId,
                Title = $"Próximo Examen: {dto.Title}",
                Message = $"Fecha: {dto.ExamDate:dd/MM/yyyy HH:mm} - Ponderación: {dto.WeightPercentage}%.",
                Type = "Exam",
                DateScheduled = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = exam.Id }, exam);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateExamDto dto)
        {
            var userId = GetUserId();
            var exam = await _context.Exams.FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId);
            if (exam == null) return NotFound();

            exam.Title = dto.Title;
            exam.SubjectId = dto.SubjectId;
            exam.ExamDate = dto.ExamDate;
            exam.Location = dto.Location;
            exam.WeightPercentage = dto.WeightPercentage;

            await _context.SaveChangesAsync();
            return Ok(exam);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = GetUserId();
            var exam = await _context.Exams.FirstOrDefaultAsync(e => e.Id == id && e.UserId == userId);
            if (exam == null) return NotFound();

            _context.Exams.Remove(exam);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
