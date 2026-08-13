using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using StudyPlanner.API.Data;
using StudyPlanner.API.DTOs;
using StudyPlanner.API.Models;

namespace StudyPlanner.API.Services
{
    public interface IAIPlannerService
    {
        Task<StudyPlan> GenerateStudyPlanAsync(int userId, AiPlanRequestDto request);
        Task<AiRecommendationResponse> GetRecommendationsAsync(int userId);
    }

    public class AIPlannerService : IAIPlannerService
    {
        private readonly StudyPlannerDbContext _context;

        public AIPlannerService(StudyPlannerDbContext context)
        {
            _context = context;
        }

        public async Task<StudyPlan> GenerateStudyPlanAsync(int userId, AiPlanRequestDto request)
        {
            var user = await _context.Users.FindAsync(userId);
            var tasks = await _context.Tasks
                .Include(t => t.Subject)
                .Where(t => t.UserId == userId && !t.IsCompleted)
                .OrderBy(t => t.DueDate)
                .ToListAsync();

            var exams = await _context.Exams
                .Include(e => e.Subject)
                .Where(e => e.UserId == userId && e.ExamDate >= DateTime.UtcNow)
                .OrderBy(e => e.ExamDate)
                .ToListAsync();

            var subjects = await _context.Subjects
                .Where(s => s.UserId == userId)
                .ToListAsync();

            var days = new[] { "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo" };
            var generatedSchedules = new List<object>();
            int dailyCapacityHours = request.AvailableHoursPerDay > 0 ? request.AvailableHoursPerDay : 4;

            // Prioritize tasks and exams based on urgency and credit/weight
            var prioritizedItems = new List<dynamic>();

            foreach (var exam in exams)
            {
                var daysUntil = Math.Max(1, (exam.ExamDate - DateTime.UtcNow).TotalDays);
                var urgencyScore = (100.0 / daysUntil) + (exam.WeightPercentage * 1.5);
                prioritizedItems.Add(new
                {
                    Type = "Examen",
                    Title = $"Preparación Examen: {exam.Title}",
                    Subject = exam.Subject?.Name ?? "General",
                    Color = exam.Subject?.Color ?? "#8B5CF6",
                    Urgency = urgencyScore,
                    AllocatedHours = Math.Min(3.0, Math.Round(exam.WeightPercentage / 10.0, 1) + 1)
                });
            }

            foreach (var task in tasks)
            {
                var daysUntil = Math.Max(1, (task.DueDate - DateTime.UtcNow).TotalDays);
                double priorityMultiplier = task.Priority == "Alta" ? 2.5 : task.Priority == "Media" ? 1.5 : 1.0;
                var urgencyScore = (50.0 / daysUntil) * priorityMultiplier;
                prioritizedItems.Add(new
                {
                    Type = "Tarea",
                    Title = $"Tarea: {task.Title}",
                    Subject = task.Subject?.Name ?? "General",
                    Color = task.Subject?.Color ?? "#3B82F6",
                    Urgency = urgencyScore,
                    AllocatedHours = task.EstimatedHours > 0 ? task.EstimatedHours : 1.5
                });
            }

            // Order by highest urgency score
            var sortedItems = prioritizedItems.OrderByDescending(x => (double)x.Urgency).ToList();

            int dayIndex = 0;
            double currentDayHours = 0;

            foreach (var item in sortedItems)
            {
                string day = days[dayIndex % 7];
                int startHour = 14 + (int)Math.Floor(currentDayHours); // Afternoon block 2:00 PM onwards
                int endHour = Math.Min(22, startHour + (int)Math.Ceiling((double)item.AllocatedHours));

                generatedSchedules.Add(new
                {
                    Day = day,
                    StartTime = $"{startHour:D2}:00",
                    EndTime = $"{endHour:D2}:00",
                    Activity = item.Title,
                    Subject = item.Subject,
                    Color = item.Color,
                    Type = item.Type,
                    Tip = request.IncludeRestBreaks ? "Toma 10 min de descanso por cada 45 min de estudio (Método Pomodoro)." : null
                });

                currentDayHours += item.AllocatedHours;
                if (currentDayHours >= dailyCapacityHours)
                {
                    currentDayHours = 0;
                    dayIndex++;
                }
            }

            var planDetails = new
            {
                TargetDailyHours = dailyCapacityHours,
                TotalActivitiesPlanned = sortedItems.Count,
                StrategyUsed = request.Strategy,
                GeneratedBlocks = generatedSchedules,
                Advice = "Prioriza las sesiones marcadas como urgentes en los primeros días de la semana."
            };

            var plan = new StudyPlan
            {
                UserId = userId,
                Title = $"Plan IA Optimizado - {DateTime.Now:dd/MM/yyyy HH:mm}",
                GeneratedAt = DateTime.UtcNow,
                Strategy = request.Strategy,
                Status = "Activo",
                DetailsJson = JsonSerializer.Serialize(planDetails)
            };

            _context.StudyPlans.Add(plan);
            await _context.SaveChangesAsync();

            return plan;
        }

        public async Task<AiRecommendationResponse> GetRecommendationsAsync(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            var tasks = await _context.Tasks.Where(t => t.UserId == userId && !t.IsCompleted).ToListAsync();
            var exams = await _context.Exams.Where(e => e.UserId == userId && e.ExamDate >= DateTime.UtcNow).ToListAsync();
            var schedules = await _context.StudySchedules.Where(s => s.UserId == userId).ToListAsync();

            var recommendations = new List<string>();
            var suggestedBreaks = new List<string>();
            bool overloadDetected = false;

            double pendingTaskHours = tasks.Sum(t => t.EstimatedHours);
            double upcomingExamsCount = exams.Count;
            int highPriorityTasks = tasks.Count(t => t.Priority == "Alta");

            double weeklyTargetCapacity = (user?.DailyTargetHours ?? 4) * 7;
            double totalWeeklyDemand = pendingTaskHours + (upcomingExamsCount * 4);

            if (totalWeeklyDemand > weeklyTargetCapacity)
            {
                overloadDetected = true;
                recommendations.Add($"⚠️ **Alerta de Sobrecarga**: Tienes {totalWeeklyDemand} hrs de carga académica vs {weeklyTargetCapacity} hrs de capacidad semanal. Te sugerimos delegar o fragmentar entregas.");
                suggestedBreaks.Add("Bloque de Descanso Forzado: 30 minutos a las 5:00 PM con caminata suave o hidratación.");
            }
            else
            {
                recommendations.Add("✅ **Balance Óptimo**: Tu carga de trabajo actual se ajusta adecuadamente a tu disponibilidad semanal.");
            }

            if (highPriorityTasks > 0)
            {
                recommendations.Add($"🔥 Tienes **{highPriorityTasks} tareas de alta prioridad**. Abórdalas en tus horas pico de energía mental (preferiblemente de 9:00 AM a 12:00 PM).");
            }

            if (exams.Any(e => (e.ExamDate - DateTime.UtcNow).TotalDays <= 3))
            {
                var urgentExam = exams.First(e => (e.ExamDate - DateTime.UtcNow).TotalDays <= 3);
                recommendations.Add($"🚨 Examen Próximo: **{urgentExam.Title}** en menos de 3 días. Dedica al menos 2 horas en técnica de 'Active Recall' y exámenes de práctica.");
            }

            recommendations.Add("💡 **Técnica Pomodoro**: Trabaja 25 minutos enfocado y descansa 5 minutos. Después de 4 ciclos, toma un descanso largo de 20-30 minutos.");
            recommendations.Add("🧠 **Repetición Espaciada**: Repasa tus materias complejas a las 24 hrs, 3 días y 7 días para fijar la información en memoria a largo plazo.");

            suggestedBreaks.Add("Pausa activa a la 1:00 PM (Almuerzo consciente sin pantallas).");
            suggestedBreaks.Add("Micro-descanso de 5 min por cada hora de estudio contiguo.");

            return new AiRecommendationResponse
            {
                Recommendations = recommendations,
                OverloadDetected = overloadDetected,
                TotalWeeklyStudyHours = Math.Round(totalWeeklyDemand, 1),
                WorkloadStatus = overloadDetected ? "Alta Carga (Riesgo de Estrés)" : "Balanceada",
                SuggestedBreaks = suggestedBreaks
            };
        }
    }
}
