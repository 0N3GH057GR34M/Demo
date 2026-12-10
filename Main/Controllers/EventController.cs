using Business.Commands;
using Business.Queries;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Main.Controllers
{
  [ApiController]
  [Route("event")]
  public class EventController : ControllerBase
  {
    private readonly IMediator _mediator;
    private readonly ILogger<EventController> _logger;

    public EventController(ILogger<EventController> logger, IMediator mediator)
    {
      ArgumentNullException.ThrowIfNull(mediator);
      ArgumentNullException.ThrowIfNull(logger);

      _logger = logger;
      _mediator = mediator;
    }

    [HttpPost]
    [Route("create")]
    public async Task<IActionResult> CreateEvent([FromBody] CreateEventCommand command)
    {
      ArgumentNullException.ThrowIfNull(command);
      await _mediator.Send(command);
      _logger.LogInformation("Event added succesfuly.");
      return Ok();
    }

    [HttpGet]
    [Route("all")]
    public async Task<IActionResult> GetAllEvents()
    {
      var events = await _mediator.Send(new GetAllEventsQuery());
      return Ok(events);
    }

    [HttpPost]
    [Route("update")]
    public async Task<IActionResult> Update([FromBody] UpdateEventCommand command)
    {
      await _mediator.Send(command);
      return Ok();
    }

    [HttpPost]
    [Route("delete")]
    public async Task<IActionResult> Delete([FromBody] Guid id)
    {
      await _mediator.Send(new DeleteEventCommand{Id = id});
      return Ok();
    }
  }
}
