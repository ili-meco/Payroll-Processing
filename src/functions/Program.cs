using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.DependencyInjection;
using PayrollDocumentProcessing.Functions.Services;

var host = new HostBuilder()
    .ConfigureFunctionsWorkerDefaults()
    .ConfigureServices(services =>
    {
        // Add services for the demo
        services.AddLogging();
        services.AddScoped<ISqlQueryGeneratorService, SqlQueryGeneratorService>();
    })
    .Build();

host.Run();