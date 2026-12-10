using Data.Interfaces;
using Domain.Entities;
using MediatR;

namespace Business.Commands
{
    public record DeleteEventCommand: IRequest
    {
        public Guid Id { get; init; }
    }

    public class DeleteEventCommandHandler : IRequestHandler<DeleteEventCommand>
    {
        private readonly IRepository<EventEntity, Guid> _eventRepository;

        public DeleteEventCommandHandler(IRepository<EventEntity, Guid> eventRepository)
        {
            ArgumentNullException.ThrowIfNull(eventRepository);
            _eventRepository = eventRepository;
        }
    
        public async Task Handle(DeleteEventCommand request, CancellationToken cancellationToken)
        {
            ArgumentNullException.ThrowIfNull(request);
            await _eventRepository.DeleteAsync(request.Id);
        }
    }
}