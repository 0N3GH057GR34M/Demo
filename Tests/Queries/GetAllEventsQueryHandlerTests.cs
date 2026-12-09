using Business.Queries;
using Data.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Moq;
using System.Linq.Expressions;

namespace Tests.Queries
{
  internal class GetAllEventsQueryHandlerTests
  {
    private readonly Mock<IRepository<EventEntity, Guid>> _mockRepository = new();
    private readonly GetAllEventsQueryHandler _handler;

    public GetAllEventsQueryHandlerTests()
    {
      _handler = new GetAllEventsQueryHandler(_mockRepository.Object);
    }

    [Test]
    public void Ctor_NullRepository_ThrowsArgumentNullException()
    {
      Assert.Throws<ArgumentNullException>(() => new GetAllEventsQueryHandler(null!));
    }

    [Test]
    public async Task Handle_EventsExist_ReturnsAllEvents()
    {
      //Arrange
      var expected = new List<EventEntity>
      {
        new EventEntity
        {
          Id = Guid.NewGuid(),
          Type = EventType.Weekend,
          Description = "First event",
          Date = DateTime.UtcNow,
        },
        new EventEntity
        {
          Id = Guid.NewGuid(),
          Type = EventType.SickDay,
          Description = "Second event",
          Date = DateTime.UtcNow.AddDays(1),
        },
      };

      _mockRepository.Setup(x =>
          x.GetAsync(It.IsAny<Expression<Func<EventEntity, bool>>?>()))
          .ReturnsAsync(expected)
          .Verifiable();

      //Act
      var actual = await _handler.Handle(new GetAllEventsQuery(), CancellationToken.None);

      //Assert
      Assert.Multiple(() =>
      {
        Assert.That(actual, Is.Not.Null);
        Assert.That(actual, Has.Exactly(2).Items);
        Assert.That(actual.Select(x => x.Id), Is.EquivalentTo(expected.Select(x => x.Id)));
      });
      _mockRepository.VerifyAll();
    }

    [Test]
    public async Task Handle_NoEvents_ReturnsEmptyResult()
    {
      //Arrange
      _mockRepository.Setup(x =>
          x.GetAsync(It.IsAny<Expression<Func<EventEntity, bool>>?>()))
          .ReturnsAsync(Enumerable.Empty<EventEntity>())
          .Verifiable();

      //Act
      var actual = await _handler.Handle(new GetAllEventsQuery(), CancellationToken.None);

      //Assert
      Assert.Multiple(() =>
      {
        Assert.That(actual, Is.Not.Null);
        Assert.That(actual, Is.Empty);
      });
      _mockRepository.VerifyAll();
    }
  }
}
