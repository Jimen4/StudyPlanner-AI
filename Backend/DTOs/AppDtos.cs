using System.ComponentModel.DataAnnotations;

namespace StudyPlanner.API.DTOs
{
    public class CreateSubjectDto
    {
        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public string Color { get; set; } = "#3B82F6";
        public string Teacher { get; set; } = string.Empty;
        public int CreditHours { get; set; } = 3;
    }

    public class CreateTaskDto
    {
        [Required, MaxLength(150)]
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public int? SubjectId { get; set; }
        public DateTime DueDate { get; set; } = DateTime.UtcNow.AddDays(1);
        public string Priority { get; set; } = "Media"; // Alta, Media, Baja
        public double EstimatedHours { get; set; } = 2.0;
    }

    public class CreateExamDto
    {
        [Required, MaxLength(150)]
        public string Title { get; set; } = string.Empty;
        [Required]
        public int SubjectId { get; set; }
        public DateTime ExamDate { get; set; } = DateTime.UtcNow.AddDays(7);
        public string Location { get; set; } = "Aula Principal";
        public double WeightPercentage { get; set; } = 25.0;
    }

    public class CreateScheduleDto
    {
        public int? SubjectId { get; set; }
        [Required]
        public string DayOfWeek { get; set; } = "Lunes";
        [Required]
        public string StartTime { get; set; } = "09:00";
        [Required]
        public string EndTime { get; set; } = "11:00";
        public string ActivityType { get; set; } = "Estudio";
    }

    public class AiPlanRequestDto
    {
        public int AvailableHoursPerDay { get; set; } = 4;
        public bool FocusOnUpcomingExams { get; set; } = true;
        public bool IncludeRestBreaks { get; set; } = true;
        public string Strategy { get; set; } = "Prioridad por Fecha y Peso";
    }

    public class AiRecommendationResponse
    {
        public List<string> Recommendations { get; set; } = new();
        public bool OverloadDetected { get; set; }
        public double TotalWeeklyStudyHours { get; set; }
        public string WorkloadStatus { get; set; } = "Óptima";
        public List<string> SuggestedBreaks { get; set; } = new();
    }
}
