using Microsoft.EntityFrameworkCore;
using StudyPlanner.API.Models;

namespace StudyPlanner.API.Data
{
    public class StudyPlannerDbContext : DbContext
    {
        public StudyPlannerDbContext(DbContextOptions<StudyPlannerDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Subject> Subjects { get; set; }
        public DbSet<TaskItem> Tasks { get; set; }
        public DbSet<Exam> Exams { get; set; }
        public DbSet<StudySchedule> StudySchedules { get; set; }
        public DbSet<StudyPlan> StudyPlans { get; set; }
        public DbSet<NotificationItem> Notifications { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User -> Subjects
            modelBuilder.Entity<Subject>()
                .HasOne(s => s.User)
                .WithMany(u => u.Subjects)
                .HasForeignKey(s => s.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // User -> Tasks
            modelBuilder.Entity<TaskItem>()
                .HasOne(t => t.User)
                .WithMany(u => u.Tasks)
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Subject -> Tasks
            modelBuilder.Entity<TaskItem>()
                .HasOne(t => t.Subject)
                .WithMany(s => s.Tasks)
                .HasForeignKey(t => t.SubjectId)
                .OnDelete(DeleteBehavior.SetNull);

            // User -> Exams
            modelBuilder.Entity<Exam>()
                .HasOne(e => e.User)
                .WithMany(u => u.Exams)
                .HasForeignKey(e => e.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Subject -> Exams
            modelBuilder.Entity<Exam>()
                .HasOne(e => e.Subject)
                .WithMany(s => s.Exams)
                .HasForeignKey(e => e.SubjectId)
                .OnDelete(DeleteBehavior.Cascade);

            // User -> StudySchedules
            modelBuilder.Entity<StudySchedule>()
                .HasOne(s => s.User)
                .WithMany(u => u.StudySchedules)
                .HasForeignKey(s => s.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // Subject -> StudySchedules
            modelBuilder.Entity<StudySchedule>()
                .HasOne(s => s.Subject)
                .WithMany(sub => sub.StudySchedules)
                .HasForeignKey(s => s.SubjectId)
                .OnDelete(DeleteBehavior.SetNull);

            // User -> StudyPlans
            modelBuilder.Entity<StudyPlan>()
                .HasOne(sp => sp.User)
                .WithMany(u => u.StudyPlans)
                .HasForeignKey(sp => sp.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // User -> Notifications
            modelBuilder.Entity<NotificationItem>()
                .HasOne(n => n.User)
                .WithMany(u => u.Notifications)
                .HasForeignKey(n => n.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        }
    }
}
