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
    public class SubjectsController : ControllerBase
    {
        private readonly StudyPlannerDbContext _context;

        public SubjectsController(StudyPlannerDbContext context)
        {
            _context = context;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var userId = GetUserId();
            var subjects = await _context.Subjects
                .Where(s => s.UserId == userId)
                .Include(s => s.Tasks)
                .Include(s => s.Exams)
                .ToListAsync();
            return Ok(subjects);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var userId = GetUserId();
            var subject = await _context.Subjects
                .Include(s => s.Tasks)
                .Include(s => s.Exams)
                .FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId);
            if (subject == null) return NotFound(new { message = "Materia no encontrada." });
            return Ok(subject);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateSubjectDto dto)
        {
            var userId = GetUserId();
            var subject = new Subject
            {
                UserId = userId,
                Name = dto.Name,
                Code = dto.Code,
                Color = dto.Color,
                Teacher = dto.Teacher,
                CreditHours = dto.CreditHours
            };

            _context.Subjects.Add(subject);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetById), new { id = subject.Id }, subject);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] CreateSubjectDto dto)
        {
            var userId = GetUserId();
            var subject = await _context.Subjects.FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId);
            if (subject == null) return NotFound();

            subject.Name = dto.Name;
            subject.Code = dto.Code;
            subject.Color = dto.Color;
            subject.Teacher = dto.Teacher;
            subject.CreditHours = dto.CreditHours;

            await _context.SaveChangesAsync();
            return Ok(subject);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var userId = GetUserId();
            var subject = await _context.Subjects.FirstOrDefaultAsync(s => s.Id == id && s.UserId == userId);
            if (subject == null) return NotFound();

            _context.Subjects.Remove(subject);
            await _context.SaveChangesAsync();
            return NoContent();
        }
    }
}
