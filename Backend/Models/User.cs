using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace StudyPlanner.API.Models
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required, EmailAddress, MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public int DailyTargetHours { get; set; } = 4;

        public string ThemePreference { get; set; } = "dark";

        // Navigation Properties
        [JsonIgnore]
        public ICollection<Subject> Subjects { get; set; } = new List<Subject>();
        [JsonIgnore]
        public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
        [JsonIgnore]
        public ICollection<Exam> Exams { get; set; } = new List<Exam>();
        [JsonIgnore]
        public ICollection<StudySchedule> StudySchedules { get; set; } = new List<StudySchedule>();
        [JsonIgnore]
        public ICollection<StudyPlan> StudyPlans { get; set; } = new List<StudyPlan>();
        [JsonIgnore]
        public ICollection<NotificationItem> Notifications { get; set; } = new List<NotificationItem>();
    }
}
