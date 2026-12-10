using Business.Services;
using Data.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Domain.Models;
using FluentValidation;
using MediatR;

namespace Business.Commands
{
  public record UpdateEventCommand: IRequest
  {
    public Guid Id { get; init; }
    public EventType Type { get; init; }
    public string? Description { get; init; }
    public DateTime Date { get; init; }
  }
  public class UpdateEventCommandHandler : IRequestHandler<UpdateEventCommand>
  {
    private readonly IRepository<EventEntity, Guid> _eventRepository;
    private readonly IDayCheckService<HolidayModel> _weekendCheckService;
    private readonly IValidator<UpdateEventCommand> _validator;

    public UpdateEventCommandHandler(
      IRepository<EventEntity, Guid> eventRepository,
      IDayCheckService<HolidayModel> weekendCheckService,
      IValidator<UpdateEventCommand> validator)
    {
      ArgumentNullException.ThrowIfNull(eventRepository);
      ArgumentNullException.ThrowIfNull(weekendCheckService);
      ArgumentNullException.ThrowIfNull(validator);

      _eventRepository = eventRepository;
      _weekendCheckService = weekendCheckService;
      _validator = validator;
    }
    
    public async Task Handle(UpdateEventCommand request, CancellationToken cancellationToken)
    {
      ArgumentNullException.ThrowIfNull(request);

      var validationResult = _validator.Validate(request);
      if (!validationResult.IsValid)
      {
        throw new ValidationException(validationResult.Errors.First().ErrorMessage);
      }

      if (!(await _weekendCheckService.CheckAsync(request.Date)))
      {
        var entity = (await _eventRepository.GetAsync(x => x.Id == request.Id)).FirstOrDefault();
        ArgumentNullException.ThrowIfNull(entity);
        entity.Description = request.Description;
        entity.Type = request.Type;
        entity.Date = request.Date;
        await _eventRepository.UpdateAsync(entity);
      }
    }
  }
}
