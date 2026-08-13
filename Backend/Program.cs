using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using StudyPlanner.API.Data;
using StudyPlanner.API.Services;

var builder = WebApplication.CreateBuilder(args);

// 1. Database Configuration (SQLite EF Core Code First)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
    ?? "Data Source=studyplanner.db";

builder.Services.AddDbContext<StudyPlannerDbContext>(options =>
    options.UseSqlite(connectionString));

// 2. Dependency Injection Services
builder.Services.AddScoped<IJwtService, JwtService>();
builder.Services.AddScoped<IAIPlannerService, AIPlannerService>();

// 3. JWT Authentication Configuration
var secretKey = builder.Configuration["Jwt:Secret"] ?? "StudyPlannerAI_SuperSecretKey_2026_MustBeLongEnough!";
var issuer = builder.Configuration["Jwt:Issuer"] ?? "StudyPlannerAPI";
var audience = builder.Configuration["Jwt:Audience"] ?? "StudyPlannerClients";

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = issuer,
        ValidAudience = audience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
    };
});

// 4. CORS Policy
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// 5. Auto-Create SQLite Database on Startup
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<StudyPlannerDbContext>();
    dbContext.Database.EnsureCreated();
}

app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "StudyPlanner AI REST API v1");
    c.RoutePrefix = "swagger";
});

app.UseCors("AllowAll");
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
