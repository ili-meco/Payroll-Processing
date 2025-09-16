using Microsoft.Azure.Functions.Worker;
using Microsoft.Azure.Functions.Worker.Http;
using Microsoft.Extensions.Logging;
using System.Net;
using System.Text.Json;
using System.Text.Json.Serialization;
using PayrollDocumentProcessing.Functions.Services;

namespace PayrollDocumentProcessing.Functions;

public class DemoFunctions
{
    private readonly ILogger<DemoFunctions> _logger;
    private readonly ISqlQueryGeneratorService _sqlGeneratorService;
    private static readonly JsonSerializerOptions _jsonOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        WriteIndented = true
    };

    public DemoFunctions(ILogger<DemoFunctions> logger, ISqlQueryGeneratorService sqlGeneratorService)
    {
        _logger = logger;
        _sqlGeneratorService = sqlGeneratorService;
    }

    [Function("QueryPayslips")]
    public async Task<HttpResponseData> QueryPayslips(
        [HttpTrigger(AuthorizationLevel.Function, "post", Route = "payslip/query")] HttpRequestData req)
    {
        try
        {
            _logger.LogInformation("🎯 Demo: Processing natural language to SQL translation");

            var requestBody = await new StreamReader(req.Body).ReadToEndAsync();
            var request = JsonSerializer.Deserialize<PayslipQueryRequest>(requestBody);

            if (request == null || string.IsNullOrEmpty(request.Query))
            {
                var badRequestResponse = req.CreateResponse(HttpStatusCode.BadRequest);
                await badRequestResponse.WriteStringAsync("Query is required");
                return badRequestResponse;
            }

            // 🎯 DEMO: Use the SQL Query Generator Service for demonstration
            var sqlResult = await _sqlGeneratorService.GenerateSqlFromNaturalLanguageAsync(
                request.Query, 
                request.EmployeeId ?? "DEMO_USER"
            );

            var response = req.CreateResponse(HttpStatusCode.OK);
            response.Headers.Add("Content-Type", "application/json");

            var result = new PayslipQueryResult
            {
                Type = "sql-demo",
                Success = true,
                Message = sqlResult.Explanation,
                Data = new
                {
                    originalQuery = sqlResult.OriginalQuery,
                    generatedSql = sqlResult.GeneratedSql,
                    confidence = sqlResult.Confidence,
                    sampleData = sqlResult.SampleData,
                    demoNote = "🎯 This is a demonstration of LLM-to-SQL translation. In production, this would execute against your actual payroll database."
                },
                Confidence = (decimal)sqlResult.Confidence
            };

            await response.WriteStringAsync(JsonSerializer.Serialize(result, _jsonOptions));
            return response;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error processing natural language query");
            var errorResponse = req.CreateResponse(HttpStatusCode.InternalServerError);
            await errorResponse.WriteStringAsync($"Error: {ex.Message}");
            return errorResponse;
        }
    }

    [Function("Health")]
    public async Task<HttpResponseData> Health(
        [HttpTrigger(AuthorizationLevel.Anonymous, "get", Route = "health")] HttpRequestData req)
    {
        var response = req.CreateResponse(HttpStatusCode.OK);
        response.Headers.Add("Content-Type", "application/json");
        
        var healthInfo = new
        {
            status = "healthy",
            service = "payroll-document-processing-demo",
            timestamp = DateTime.UtcNow,
            version = "1.0.0-demo"
        };

        await response.WriteStringAsync(JsonSerializer.Serialize(healthInfo, _jsonOptions));
        return response;
    }
}

// Request/Response models for the demo
public class PayslipQueryRequest
{
    public string Query { get; set; } = string.Empty;
    public string EmployeeId { get; set; } = string.Empty;
    public string UserId { get; set; } = string.Empty;
}

public class PayslipQueryResult
{
    public string Type { get; set; } = string.Empty; // "payslip", "list", "summary", "error", "sql-demo"
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
    public object? Data { get; set; }
    public decimal Confidence { get; set; }
}