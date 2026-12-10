using Business.Commands;
using Data.Interfaces;
using Domain.Entities;
using Moq;

namespace Tests.Commands
{
  internal class DeleteEventCommandHandlerTests
  {
    private Mock<IRepository<EventEntity, Guid>> _mockRepository = null!;
    private DeleteEventCommandHandler _handler = null!;

    [SetUp]
    public void SetUp()
    {
      _mockRepository = new Mock<IRepository<EventEntity, Guid>>();
      _handler = new DeleteEventCommandHandler(_mockRepository.Object);
    }

    [Test]
    public void Ctor_NullRepository_ThrowsArgumentNullException()
    {
      Assert.Throws<ArgumentNullException>(() => new DeleteEventCommandHandler(null!));
    }

    [Test]
    public async Task Handle_NullRequest_ThrowsArgumentNullException()
    {
      await Assert.ThrowsAsync<ArgumentNullException>(
        async () => await _handler.Handle(null!, CancellationToken.None));
    }

    [Test]
    public async Task Handle_ValidCommand_DeletesEventById()
    {
      //Arrange
      var id = Guid.NewGuid();
      var command = new DeleteEventCommand { Id = id };

      _mockRepository.Setup(x =>
          x.DeleteAsync(It.IsAny<Guid>()))
          .Returns(Task.CompletedTask)
          .Verifiable();

      //Act
      await _handler.Handle(command, CancellationToken.None);

      //Assert
      _mockRepository.Verify(x => x.DeleteAsync(id), Times.Once);
      _mockRepository.VerifyAll();
    }
  }
}
