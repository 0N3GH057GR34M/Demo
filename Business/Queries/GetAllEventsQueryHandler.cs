using Data.Interfaces;
using Domain.Entities;
using MediatR;

namespace Business.Queries
{
  public record GetAllEventsQuery : IRequest<IEnumerable<EventEntity>>;

  public class GetAllEventsQueryHandler : IRequestHandler<GetAllEventsQuery, IEnumerable<EventEntity>>
  {
    private readonly IRepository<EventEntity, Guid> _eventRepository;

    public GetAllEventsQueryHandler(IRepository<EventEntity, Guid> eventRepository)
    {
      ArgumentNullException.ThrowIfNull(eventRepository);

      _eventRepository = eventRepository;
    }

    public async Task<IEnumerable<EventEntity>> Handle(GetAllEventsQuery request, CancellationToken cancellationToken)
    {
      return await _eventRepository.GetAsync();
    }
  }
}
