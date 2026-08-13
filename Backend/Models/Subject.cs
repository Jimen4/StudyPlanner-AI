using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace StudyPlanner.API.Models
{
    public class Subject
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [MaxLength(20)]
        public string Code { get; set; } = string.Empty;

        [MaxLength(30)]
        public string Color { get; set; } = "#3B82F6"; // Default Blue hex

        [MaxLength(100)]
        public string Teacher { get; set; } = string.Empty;

        public int CreditHours { get; set; } = 3;

        // Navigation Properties
        [ForeignKey("UserId")]
        [JsonIgnore]
        public User? User { get; set; }

        [JsonIgnore]
        public ICollection<TaskItem> Tasks { get; set; } = new List<TaskItem>();
        [JsonIgnore]
        public ICollection<Exam> Exams { get; set; } = new List<Exam>();
        [JsonIgnore]
        public ICollection<StudySchedule> StudySchedules { get; set; } = new List<StudySchedule>();
    }
}
