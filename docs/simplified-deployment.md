# Simplified Blob Storage Deployment Guide

This guide covers deploying the simplified payroll document processing solution using Azure Blob Storage instead of Oracle integration.

## 🎯 Architecture Overview

The simplified architecture uses Azure Blob Storage with a structured container hierarchy:

```
Storage Account
├── source/          # Original payslip PDFs
│   └── {employeeId}/{year}/{date}.pdf
├── processed/       # Canonical JSON data  
│   └── {employeeId}/{year}/{date}.json
├── standardized/    # Generated standard PDFs
│   └── {employeeId}/{year}/{date}-standard.pdf
└── templates/       # PDF templates
    └── company-template.pdf
```

## 🚀 Quick Deployment

### 1. Prerequisites

- [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli)
- [Azure Developer CLI (azd)](https://docs.microsoft.com/en-us/azure/developer/azure-developer-cli/)
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/) (for frontend)

### 2. Login and Initialize

```powershell
# Login to Azure
az login

# Initialize azd environment
azd auth login
azd init
```

### 3. Deploy Infrastructure and Application

```powershell
# Deploy everything with one command
azd up

# Or deploy incrementally:
azd provision  # Infrastructure only
azd deploy     # Application only
```

### 4. Upload Sample Data

After deployment, upload sample payslip data:

```powershell
# Get storage account name from deployment
$storageAccount = azd env get-values --output json | ConvertFrom-Json | Select-Object -ExpandProperty AZURE_STORAGE_ACCOUNT_NAME

# Upload sample payslips
.\scripts\upload-sample-data.ps1 -StorageAccountName $storageAccount -EmployeeId "EMP001" -Year 2024
```

## 📁 Blob Storage Organization

### Container Structure

- **source/**: Original payslip PDFs uploaded manually or via migration scripts
- **processed/**: Canonical JSON extracted by Document Intelligence  
- **standardized/**: Generated standardized PDF payslips
- **templates/**: PDF templates for standardized output

### File Naming Convention

```
{employeeId}/{year}/{payPeriodEnd:yyyy-MM-dd}.{extension}

Examples:
source/EMP001/2024/2024-01-31.pdf
processed/EMP001/2024/2024-01-31.json
standardized/EMP001/2024/2024-01-31-standard.pdf
```

### Metadata Tags

Each blob includes metadata for searchability:
- `employeeId`: Employee identifier
- `payPeriodEnd`: Pay period end date (yyyy-MM-dd)
- `uploadDate`: When the file was uploaded
- `processedDate`: When Document Intelligence processed it
- `fileType`: Type classification (payslip-pdf, canonical-json, etc.)

## 🔧 Configuration

### Environment Variables

The Function App automatically configures these settings:

```
STORAGE_ACCOUNT_NAME=<deployed-storage-account>
DOCUMENT_INTELLIGENCE_ENDPOINT=<deployed-di-endpoint>
KEY_VAULT_URL=<deployed-keyvault-url>
AZURE_CLIENT_ID=<managed-identity-client-id>
```

### Managed Identity Permissions

The deployment automatically configures:
- **Storage Blob Data Contributor** on Storage Account
- **Cognitive Services User** on Document Intelligence
- **Key Vault Secrets User** on Key Vault

## 🧪 Testing the Solution

### 1. Upload Sample Data

```powershell
# Upload test payslips for multiple employees
.\scripts\upload-sample-data.ps1 -StorageAccountName $storageAccount -EmployeeId "EMP001"
.\scripts\upload-sample-data.ps1 -StorageAccountName $storageAccount -EmployeeId "EMP002"
.\scripts\upload-sample-data.ps1 -StorageAccountName $storageAccount -EmployeeId "EMP003"
```

### 2. Test API Endpoints

Get the Function App URL:
```powershell
$functionUrl = azd env get-values --output json | ConvertFrom-Json | Select-Object -ExpandProperty AZURE_FUNCTION_URL
```

Test available payslips:
```powershell
# Get available payslips for an employee
Invoke-RestMethod -Uri "$functionUrl/api/payslip/available/EMP001?year=2024" -Method GET
```

Process a payslip:
```powershell
# Process a specific payslip
$processRequest = @{
    employeeId = "EMP001"
    payPeriodEnd = "2024-01-31"
    userId = "testuser@company.com"
} | ConvertTo-Json

Invoke-RestMethod -Uri "$functionUrl/api/payslip/process-blob" -Method POST -Body $processRequest -ContentType "application/json"
```

### 3. Verify Processing

Check the processed container for canonical JSON:
```powershell
az storage blob list --account-name $storageAccount --container-name "processed" --output table --auth-mode login
```

## 📊 Monitoring and Logs

### Application Insights

View application logs and metrics:
```powershell
# Get Application Insights resource
$appInsights = azd env get-values --output json | ConvertFrom-Json | Select-Object -ExpandProperty AZURE_APPLICATION_INSIGHTS_NAME

# Open in Azure Portal
az monitor app-insights component show --app $appInsights --resource-group $(azd env get-values --output json | ConvertFrom-Json | Select-Object -ExpandProperty AZURE_RESOURCE_GROUP) --query "appId" -o tsv
```

### Storage Analytics

Monitor blob storage usage:
```powershell
# View storage metrics
az monitor metrics list --resource $storageAccount --metric "BlobCount,BlobCapacity" --interval PT1H
```

## 🔄 Migration from Legacy Systems

### Bulk Upload Strategy

For migrating existing payslips from legacy systems:

1. **Extract PDFs** from legacy database/file system
2. **Organize** using the naming convention: `{employeeId}/{year}/{date}.pdf`
3. **Bulk upload** using Azure Storage Explorer or AzCopy
4. **Process** using the bulk processing endpoint

### AzCopy Example

```powershell
# Download and install AzCopy
$azcopyUrl = "https://aka.ms/downloadazcopy-v10-windows"

# Bulk upload organized payslips
azcopy login
azcopy copy "C:\legacy-payslips\*" "https://$storageAccount.blob.core.windows.net/source/" --recursive
```

## 🔐 Security Considerations

### Access Control

- **Managed Identity**: All Azure services authenticate using managed identity
- **RBAC**: Granular permissions using custom Azure roles
- **Network Security**: Function App and storage can be secured with private endpoints
- **Encryption**: All data encrypted at rest and in transit

### Compliance

- **Data Residency**: Choose appropriate Azure region for data sovereignty
- **Retention**: Configure blob lifecycle policies for automatic cleanup
- **Audit**: All access logged in Application Insights and Azure Activity Log

## 🔧 Customization

### Adding New Payslip Formats

1. Update `PayslipMappingService.cs` with new field mappings
2. Test with sample documents
3. Deploy updated Function App

### Custom PDF Templates

1. Upload new templates to `templates/` container
2. Update `PdfGenerationService.cs` to use new template
3. Configure template selection logic

### Bulk Processing

For high-volume scenarios, consider:
- Event-driven processing using Blob Trigger Functions
- Azure Data Factory for orchestrated ETL pipelines
- Azure Batch for parallel processing

## 📈 Scaling Considerations

### Performance

- **Function App**: Scales automatically based on demand
- **Storage**: Handles petabytes of data with automatic scaling
- **Document Intelligence**: Built-in rate limiting and regional distribution

### Cost Optimization

- **Storage Tiers**: Use Cool/Archive tiers for older payslips
- **Function Consumption**: Pay only for actual usage
- **Reserved Capacity**: Consider reservations for predictable workloads

## 🚨 Troubleshooting

### Common Issues

1. **Function Not Starting**: Check managed identity permissions
2. **Document Processing Fails**: Verify Document Intelligence quota and limits
3. **Storage Access Denied**: Ensure RBAC assignments are correct
4. **Frontend Not Loading**: Check Static Web App deployment status

### Debug Commands

```powershell
# Check Function App logs
az webapp log tail --name $functionAppName --resource-group $resourceGroup

# Test storage connectivity
az storage blob list --account-name $storageAccount --container-name source --auth-mode login

# Verify managed identity
az webapp identity show --name $functionAppName --resource-group $resourceGroup
```

This simplified architecture provides all the benefits of AI-powered document processing while eliminating the complexity of Oracle database integration, making it easier to deploy, test, and maintain.