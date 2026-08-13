using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace StudyPlanner.API.Models
{
    public class TaskItem
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        public int? SubjectId { get; set; }

        [Required, MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public DateTime DueDate { get; set; } = DateTime.UtcNow.AddDays(1);

        [MaxLength(20)]
        public string Priority { get; set; } = "Media"; // Alta, Media, Baja

        public bool IsCompleted { get; set; } = false;

        public double EstimatedHours { get; set; } = 2.0;

        // Navigation Properties
        [ForeignKey("UserId")]
        [JsonIgnore]
        public User? User { get; set; }

        [ForeignKey("SubjectId")]
        public Subject? Subject { get; set; }
    }
}
