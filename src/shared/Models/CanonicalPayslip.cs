using System.Text.Json.Serialization;

namespace PayrollDocumentProcessing.Shared.Models;

/// <summary>
/// Canonical schema for standardized payslip data extracted from various PDF formats
/// </summary>
public class CanonicalPayslip
{
    [JsonPropertyName("employee")]
    public EmployeeInfo Employee { get; set; } = new();

    [JsonPropertyName("payPeriod")]
    public PayPeriodInfo PayPeriod { get; set; } = new();

    [JsonPropertyName("earnings")]
    public List<EarningsItem> Earnings { get; set; } = new();

    [JsonPropertyName("deductions")]
    public List<DeductionItem> Deductions { get; set; } = new();

    [JsonPropertyName("taxes")]
    public List<TaxItem> Taxes { get; set; } = new();

    [JsonPropertyName("summary")]
    public PaySummary Summary { get; set; } = new();

    [JsonPropertyName("company")]
    public CompanyInfo Company { get; set; } = new();

    [JsonPropertyName("metadata")]
    public PayslipMetadata Metadata { get; set; } = new();
}

public class EmployeeInfo
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("department")]
    public string Department { get; set; } = string.Empty;

    [JsonPropertyName("position")]
    public string Position { get; set; } = string.Empty;

    [JsonPropertyName("hireDate")]
    public DateTime? HireDate { get; set; }

    [JsonPropertyName("address")]
    public AddressInfo? Address { get; set; }
}

public class AddressInfo
{
    [JsonPropertyName("street")]
    public string Street { get; set; } = string.Empty;

    [JsonPropertyName("city")]
    public string City { get; set; } = string.Empty;

    [JsonPropertyName("state")]
    public string State { get; set; } = string.Empty;

    [JsonPropertyName("zipCode")]
    public string ZipCode { get; set; } = string.Empty;

    [JsonPropertyName("country")]
    public string Country { get; set; } = string.Empty;
}

public class PayPeriodInfo
{
    [JsonPropertyName("startDate")]
    public DateTime StartDate { get; set; }

    [JsonPropertyName("endDate")]
    public DateTime EndDate { get; set; }

    [JsonPropertyName("payDate")]
    public DateTime PayDate { get; set; }

    [JsonPropertyName("frequency")]
    public string Frequency { get; set; } = string.Empty; // Weekly, Bi-Weekly, Monthly, etc.

    [JsonPropertyName("periodNumber")]
    public int PeriodNumber { get; set; }

    [JsonPropertyName("year")]
    public int Year { get; set; }
}

public class EarningsItem
{
    [JsonPropertyName("type")]
    public string Type { get; set; } = string.Empty; // Base Salary, Overtime, Bonus, etc.

    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;

    [JsonPropertyName("hours")]
    public decimal? Hours { get; set; }

    [JsonPropertyName("rate")]
    public decimal? Rate { get; set; }

    [JsonPropertyName("currentAmount")]
    public decimal CurrentAmount { get; set; }

    [JsonPropertyName("yearToDateAmount")]
    public decimal YearToDateAmount { get; set; }
}

public class DeductionItem
{
    [JsonPropertyName("type")]
    public string Type { get; set; } = string.Empty; // Health Insurance, Retirement, etc.

    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;

    [JsonPropertyName("currentAmount")]
    public decimal CurrentAmount { get; set; }

    [JsonPropertyName("yearToDateAmount")]
    public decimal YearToDateAmount { get; set; }

    [JsonPropertyName("isPreTax")]
    public bool IsPreTax { get; set; }
}

public class TaxItem
{
    [JsonPropertyName("type")]
    public string Type { get; set; } = string.Empty; // Federal, State, Local, etc.

    [JsonPropertyName("description")]
    public string Description { get; set; } = string.Empty;

    [JsonPropertyName("currentAmount")]
    public decimal CurrentAmount { get; set; }

    [JsonPropertyName("yearToDateAmount")]
    public decimal YearToDateAmount { get; set; }

    [JsonPropertyName("taxableWages")]
    public decimal? TaxableWages { get; set; }
}

public class PaySummary
{
    [JsonPropertyName("grossPay")]
    public decimal GrossPay { get; set; }

    [JsonPropertyName("totalDeductions")]
    public decimal TotalDeductions { get; set; }

    [JsonPropertyName("totalTaxes")]
    public decimal TotalTaxes { get; set; }

    [JsonPropertyName("netPay")]
    public decimal NetPay { get; set; }

    [JsonPropertyName("yearToDateGross")]
    public decimal YearToDateGross { get; set; }

    [JsonPropertyName("yearToDateDeductions")]
    public decimal YearToDateDeductions { get; set; }

    [JsonPropertyName("yearToDateTaxes")]
    public decimal YearToDateTaxes { get; set; }

    [JsonPropertyName("yearToDateNet")]
    public decimal YearToDateNet { get; set; }
}

public class CompanyInfo
{
    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("address")]
    public AddressInfo? Address { get; set; }

    [JsonPropertyName("taxId")]
    public string TaxId { get; set; } = string.Empty;

    [JsonPropertyName("logo")]
    public string? LogoUrl { get; set; }
}

public class PayslipMetadata
{
    [JsonPropertyName("sourceFormat")]
    public string SourceFormat { get; set; } = string.Empty; // Original PDF format identifier

    [JsonPropertyName("extractedAt")]
    public DateTime ExtractedAt { get; set; }

    [JsonPropertyName("confidence")]
    public decimal Confidence { get; set; }

    [JsonPropertyName("documentId")]
    public string DocumentId { get; set; } = string.Empty;

    [JsonPropertyName("version")]
    public string Version { get; set; } = "1.0";

    [JsonPropertyName("processingInfo")]
    public ProcessingInfo? ProcessingInfo { get; set; }
}

public class ProcessingInfo
{
    [JsonPropertyName("documentIntelligenceModelId")]
    public string DocumentIntelligenceModelId { get; set; } = string.Empty;

    [JsonPropertyName("processingTime")]
    public TimeSpan ProcessingTime { get; set; }

    [JsonPropertyName("errors")]
    public List<string> Errors { get; set; } = new();

    [JsonPropertyName("warnings")]
    public List<string> Warnings { get; set; } = new();
}