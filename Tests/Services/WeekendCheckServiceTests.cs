using Business.Implementations;
using Domain.Models;
using Moq;

namespace Tests.Services
{
  internal class WeekendCheckServiceTests
  {
    private readonly Mock<IHttpClientFactory> _mockHttpClientFactory = new();
    private readonly Mock<HttpClient> _mockHttpClient = new();
    private readonly WeekendCheckService _service;

    public WeekendCheckServiceTests()
    {
      _service = new WeekendCheckService(
        _mockHttpClientFactory.Object);
    }

    [Test]
    public void CheckAsync_WeekendDate_TrueResult()
    {
      //Arrange

      _mockHttpClientFactory.Setup(_ => _.CreateClient(It.IsAny<string>())).Returns(_mockHttpClient.Object);

      var date = new DateTime(2024, 1, 27);

      var holiday = new HolidayModel
      {
        Date = date,
      };

      //Act 
      var result = _service.CheckAsync(date).Result;

      //Assert 
      _mockHttpClientFactory.VerifyAll();
      _mockHttpClient.VerifyAll();

      Assert.That(result, Is.True);
    }
  }
}
