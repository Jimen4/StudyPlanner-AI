using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace StudyPlanner.API.Models
{
    public class Exam
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        [Required]
        public int SubjectId { get; set; }

        [Required, MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        public DateTime ExamDate { get; set; } = DateTime.UtcNow.AddDays(7);

        [MaxLength(100)]
        public string Location { get; set; } = "Aula Principal";

        public double WeightPercentage { get; set; } = 25.0;

        // Navigation Properties
        [ForeignKey("UserId")]
        [JsonIgnore]
        public User? User { get; set; }

        [ForeignKey("SubjectId")]
        public Subject? Subject { get; set; }
    }
}
