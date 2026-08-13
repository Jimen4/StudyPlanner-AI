using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudyPlanner.API.DTOs;
using StudyPlanner.API.Services;

namespace StudyPlanner.API.Controllers
{
    [ApiController]
    [Route("api/ai")]
    [Authorize]
    public class AiPlannerController : ControllerBase
    {
        private readonly IAIPlannerService _aiService;

        public AiPlannerController(IAIPlannerService aiService)
        {
            _aiService = aiService;
        }

        private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        [HttpPost("generate-plan")]
        public async Task<IActionResult> GeneratePlan([FromBody] AiPlanRequestDto request)
        {
            var userId = GetUserId();
            var plan = await _aiService.GenerateStudyPlanAsync(userId, request);
            return Ok(plan);
        }

        [HttpGet("recommendations")]
        public async Task<IActionResult> GetRecommendations()
        {
            var userId = GetUserId();
            var result = await _aiService.GetRecommendationsAsync(userId);
            return Ok(result);
        }
    }
}
