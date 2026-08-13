using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace StudyPlanner.API.Models
{
    public class NotificationItem
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        [Required, MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        [Required]
        public string Message { get; set; } = string.Empty;

        public DateTime DateScheduled { get; set; } = DateTime.UtcNow;

        [MaxLength(30)]
        public string Type { get; set; } = "AI"; // Task, Exam, Schedule, AI

        public bool IsRead { get; set; } = false;

        // Navigation Properties
        [ForeignKey("UserId")]
        [JsonIgnore]
        public User? User { get; set; }
    }
}
