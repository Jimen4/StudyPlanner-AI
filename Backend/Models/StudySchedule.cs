using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace StudyPlanner.API.Models
{
    public class StudySchedule
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        public int? SubjectId { get; set; }

        [Required, MaxLength(20)]
        public string DayOfWeek { get; set; } = "Lunes"; // Lunes, Martes, Miércoles, Jueves, Viernes, Sábado, Domingo

        [Required, MaxLength(10)]
        public string StartTime { get; set; } = "09:00";

        [Required, MaxLength(10)]
        public string EndTime { get; set; } = "11:00";

        [MaxLength(50)]
        public string ActivityType { get; set; } = "Estudio"; // Clase, Estudio, Repaso, Descanso

        // Navigation Properties
        [ForeignKey("UserId")]
        [JsonIgnore]
        public User? User { get; set; }

        [ForeignKey("SubjectId")]
        public Subject? Subject { get; set; }
    }
}
