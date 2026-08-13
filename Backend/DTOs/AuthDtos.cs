using System.ComponentModel.DataAnnotations;

namespace StudyPlanner.API.DTOs
{
    public class RegisterDto
    {
        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required, EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required, MinLength(6)]
        public string Password { get; set; } = string.Empty;
    }

    public class LoginDto
    {
        [Required, EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string Password { get; set; } = string.Empty;
    }

    public class UserResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public int DailyTargetHours { get; set; }
        public string ThemePreference { get; set; } = "dark";
        public string Token { get; set; } = string.Empty;
    }

    public class UpdateProfileDto
    {
        [Required, MaxLength(100)]
        public string Name { get; set; } = string.Empty;
        public int DailyTargetHours { get; set; } = 4;
        public string ThemePreference { get; set; } = "dark";
    }
}
