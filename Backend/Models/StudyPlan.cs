using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace StudyPlanner.API.Models
{
    public class StudyPlan
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        [Required, MaxLength(150)]
        public string Title { get; set; } = string.Empty;

        public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;

        public string Strategy { get; set; } = "Equilibrada";

        public string Status { get; set; } = "Activo";

        public string DetailsJson { get; set; } = "{}";

        // Navigation Properties
        [ForeignKey("UserId")]
        [JsonIgnore]
        public User? User { get; set; }
    }
}
