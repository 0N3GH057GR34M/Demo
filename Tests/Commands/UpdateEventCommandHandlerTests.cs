using Business.Commands;
using Business.Services;
using Data.Interfaces;
using Domain.Entities;
using Domain.Enums;
using Domain.Models;
using FluentValidation;
using FluentValidation.Results;
using Moq;
using System.Linq.Expressions;
using ValidationResult = FluentValidation.Results.ValidationResult;

namespace Tests.Commands
{
  internal class UpdateEventCommandHandlerTests
  {
    private Mock<IRepository<EventEntity, Guid>> _mockRepository = null!;
    private Mock<IDayCheckService<HolidayModel>> _mockWeekendCheckService = null!;
    private Mock<IValidator<UpdateEventCommand>> _mockValidator = null!;
    private UpdateEventCommandHandler _handler = null!;

    [SetUp]
    public void SetUp()
    {
      _mockRepository = new Mock<IRepository<EventEntity, Guid>>();
      _mockWeekendCheckService = new Mock<IDayCheckService<HolidayModel>>();
      _mockValidator = new Mock<IValidator<UpdateEventCommand>>();
      _handler = new UpdateEventCommandHandler(
        _mockRepository.Object,
        _mockWeekendCheckService.Object,
        _mockValidator.Object);
    }

    [Test]
    public void Ctor_NullRepository_ThrowsArgumentNullException()
    {
      Assert.Throws<ArgumentNullException>(() => new UpdateEventCommandHandler(
        null!,
        _mockWeekendCheckService.Object,
        _mockValidator.Object));
    }

    [Test]
    public void Ctor_NullWeekendCheckService_ThrowsArgumentNullException()
    {
      Assert.Throws<ArgumentNullException>(() => new UpdateEventCommandHandler(
        _mockRepository.Object,
        null!,
        _mockValidator.Object));
    }

    [Test]
    public void Ctor_NullValidator_ThrowsArgumentNullException()
    {
      Assert.Throws<ArgumentNullException>(() => new UpdateEventCommandHandler(
        _mockRepository.Object,
        _mockWeekendCheckService.Object,
        null!));
    }

    [Test]
    public async Task Handle_NullRequest_ThrowsArgumentNullException()
    {
      await Assert.ThrowsAsync<ArgumentNullException>(
        async () => await _handler.Handle(null!, CancellationToken.None));
    }

    [Test]
    public async Task Handle_InvalidCommand_ThrowsValidationException()
    {
      //Arrange
      var command = new UpdateEventCommand
      {
        Id = Guid.NewGuid(),
        Type = EventType.Weekend,
        Description = "Some description",
        Date = DateTime.UtcNow,
      };

      _mockValidator.Setup(x =>
          x.Validate(It.IsAny<UpdateEventCommand>()))
          .Returns(new ValidationResult(new[]
          {
            new ValidationFailure("Date", "Incorrect date provided."),
          }))
          .Verifiable();

      //Act & Assert
      await Assert.ThrowsAsync<ValidationException>(
        async () => await _handler.Handle(command, CancellationToken.None));
      _mockValidator.VerifyAll();
      _mockRepository.Verify(
        x => x.UpdateAsync(It.IsAny<EventEntity>()),
        Times.Never);
    }

    [Test]
    public async Task Handle_WeekendDate_NoUpdatePerformed()
    {
      //Arrange
      var command = new UpdateEventCommand
      {
        Id = Guid.NewGuid(),
        Type = EventType.Weekend,
        Description = "Some description",
        Date = DateTime.UtcNow.AddDays(1),
      };

      _mockValidator.Setup(x =>
          x.Validate(It.IsAny<UpdateEventCommand>()))
          .Returns(new ValidationResult(new ValidationFailure[0]))
          .Verifiable();
      _mockWeekendCheckService.Setup(x =>
          x.CheckAsync(It.IsAny<DateTime>()))
          .ReturnsAsync(true)
          .Verifiable();

      //Act
      await _handler.Handle(command, CancellationToken.None);

      //Assert
      _mockValidator.VerifyAll();
      _mockWeekendCheckService.VerifyAll();
      _mockRepository.Verify(
        x => x.GetAsync(It.IsAny<Expression<Func<EventEntity, bool>>?>()),
        Times.Never);
      _mockRepository.Verify(
        x => x.UpdateAsync(It.IsAny<EventEntity>()),
        Times.Never);
    }

    [Test]
    public async Task Handle_ValidCommand_UpdatesExistingEntity()
    {
      //Arrange
      var id = Guid.NewGuid();
      var newDate = DateTime.UtcNow.AddDays(2);

      var command = new UpdateEventCommand
      {
        Id = id,
        Type = EventType.SickDay,
        Description = "Updated description",
        Date = newDate,
      };

      var existing = new EventEntity
      {
        Id = id,
        Type = EventType.Weekend,
        Description = "Original description",
        Date = DateTime.UtcNow,
      };

      _mockValidator.Setup(x =>
          x.Validate(It.IsAny<UpdateEventCommand>()))
          .Returns(new ValidationResult(new ValidationFailure[0]))
          .Verifiable();
      _mockWeekendCheckService.Setup(x =>
          x.CheckAsync(It.IsAny<DateTime>()))
          .ReturnsAsync(false)
          .Verifiable();
      _mockRepository.Setup(x =>
          x.GetAsync(It.IsAny<Expression<Func<EventEntity, bool>>?>()))
          .ReturnsAsync(new[] { existing })
          .Verifiable();
      _mockRepository.Setup(x =>
          x.UpdateAsync(It.IsAny<EventEntity>()))
          .Returns(Task.CompletedTask)
          .Verifiable();

      //Act
      await _handler.Handle(command, CancellationToken.None);

      //Assert
      Assert.Multiple(() =>
      {
        Assert.That(existing.Type, Is.EqualTo(EventType.SickDay));
        Assert.That(existing.Description, Is.EqualTo("Updated description"));
        Assert.That(existing.Date, Is.EqualTo(newDate));
      });
      _mockValidator.VerifyAll();
      _mockWeekendCheckService.VerifyAll();
      _mockRepository.VerifyAll();
    }
  }
}
