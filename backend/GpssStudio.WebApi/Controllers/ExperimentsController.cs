using GpssStudio.Simulation.Experiments;
using GpssStudio.WebApi.Application.Simulation;
using Microsoft.AspNetCore.Mvc;

namespace GpssStudio.WebApi.Controllers;

/// <summary>
/// Experiments with a model: series over the full factorial plan of factor levels with replications,
/// indicator statistics (95 % confidence intervals) and the best plan point for an objective.
/// </summary>
[ApiController]
[Route("api/alina-gpss/studio/experiments")]
[Produces("application/json")]
[ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
public sealed class ExperimentsController(ExperimentJobs jobs) : ControllerBase
{
    private const int MaxModelLength = 1_000_000;

    [HttpPost("jobs")]
    public ActionResult<ExperimentProgress> Start([FromBody] ExperimentRequest request)
    {
        if (request.ModelText.Length > MaxModelLength) throw new ArgumentException("Текст модели слишком большой.");
        var progress = jobs.Start(request);
        if (progress is null) return Problem(statusCode: StatusCodes.Status429TooManyRequests, detail: "Сервер занят другими сериями. Повторите запуск позднее.");
        return AcceptedAtAction(nameof(Progress), new { id = progress.Id }, progress);
    }

    [HttpGet("jobs/{id:guid}")]
    public ActionResult<ExperimentProgress> Progress(Guid id) =>
        jobs.Read(id) is { } progress ? Ok(progress) : NotFound();

    [HttpPost("jobs/{id:guid}/cancel")]
    public ActionResult<ExperimentProgress> Cancel(Guid id) =>
        jobs.Read(id, cancel: true) is { } progress ? Ok(progress) : NotFound();

    [HttpPost]
    public ActionResult<ExperimentResult> Run([FromBody] ExperimentRequest request, CancellationToken cancellationToken)
    {
        if (request.ModelText.Length > MaxModelLength)
        {
            throw new ArgumentException("Текст модели слишком большой.");
        }

        return Ok(ExperimentRunner.Run(request, cancellationToken));
    }
}
