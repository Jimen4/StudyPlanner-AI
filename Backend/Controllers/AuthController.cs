using System.Security.Claims;
using BCrypt.Net;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudyPlanner.API.Data;
using StudyPlanner.API.DTOs;
using StudyPlanner.API.Models;
using StudyPlanner.API.Services;

namespace StudyPlanner.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly StudyPlannerDbContext _context;
        private readonly IJwtService _jwtService;

        public AuthController(StudyPlannerDbContext context, IJwtService jwtService)
        {
            _context = context;
            _jwtService = jwtService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            if (await _context.Users.AnyAsync(u => u.Email.ToLower() == dto.Email.ToLower()))
            {
                return BadRequest(new { message = "El correo electrónico ya está registrado." });
            }

            var user = new User
            {
                Name = dto.Name,
                Email = dto.Email.ToLower(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                CreatedAt = DateTime.UtcNow,
                DailyTargetHours = 4,
                ThemePreference = "dark"
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            // Seed default subjects and sample notifications for demo experience
            var defaultSubjects = new List<Subject>
            {
                new Subject { UserId = user.Id, Name = "Matemáticas Discretas", Code = "MAT-101", Color = "#3B82F6", Teacher = "Dr. García", CreditHours = 4 },
                new Subject { UserId = user.Id, Name = "Programación C# & .NET", Code = "PROG-202", Color = "#8B5CF6", Teacher = "Ing. Rodríguez", CreditHours = 5 },
                new Subject { UserId = user.Id, Name = "Bases de Datos SQLite", Code = "BD-301", Color = "#10B981", Teacher = "Dra. Martínez", CreditHours = 3 }
            };
            _context.Subjects.AddRange(defaultSubjects);
            await _context.SaveChangesAsync();

            // Add initial tasks
            var sampleTasks = new List<TaskItem>
            {
                new TaskItem { UserId = user.Id, SubjectId = defaultSubjects[1].Id, Title = "Proyecto API REST en C#", Description = "Implementar la arquitectura EF Core y JWT", DueDate = DateTime.UtcNow.AddDays(2), Priority = "Alta", EstimatedHours = 3.5 },
                new TaskItem { UserId = user.Id, SubjectId = defaultSubjects[0].Id, Title = "Taller de Lógica Proposicional", Description = "Ejercicios del capítulo 4", DueDate = DateTime.UtcNow.AddDays(4), Priority = "Media", EstimatedHours = 2.0 }
            };
            _context.Tasks.AddRange(sampleTasks);

            // Add initial notification
            _context.Notifications.Add(new NotificationItem
            {
                UserId = user.Id,
                Title = "¡Bienvenido a StudyPlanner AI!",
                Message = "Tu asistente académico impulsado por IA está listo para organizar tus estudios.",
                Type = "AI",
                DateScheduled = DateTime.UtcNow
            });
            await _context.SaveChangesAsync();

            var token = _jwtService.GenerateToken(user);

            return Ok(new UserResponseDto
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email,
                DailyTargetHours = user.DailyTargetHours,
                ThemePreference = user.ThemePreference,
                Token = token
            });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower());
            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            {
                return Unauthorized(new { message = "Credenciales incorrectas." });
            }

            var token = _jwtService.GenerateToken(user);

            return Ok(new UserResponseDto
            {
                Id = user.Id,
                Name = user.Name,
                Email = user.Email,
                DailyTargetHours = user.DailyTargetHours,
                ThemePreference = user.ThemePreference,
                Token = token
            });
        }

        [HttpGet("profile")]
        [Authorize]
        public async Task<IActionResult> GetProfile()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound();

            return Ok(new
            {
                user.Id,
                user.Name,
                user.Email,
                user.DailyTargetHours,
                user.ThemePreference,
                user.CreatedAt
            });
        }

        [HttpPut("profile")]
        [Authorize]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileDto dto)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var user = await _context.Users.FindAsync(userId);
            if (user == null) return NotFound();

            user.Name = dto.Name;
            user.DailyTargetHours = dto.DailyTargetHours;
            user.ThemePreference = dto.ThemePreference;

            await _context.SaveChangesAsync();
            return Ok(user);
        }
    }
}
