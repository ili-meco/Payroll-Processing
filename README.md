# Payroll Document Processing Solution

A comprehensive Azure-based solution for processing legacy payroll documents using Azure AI Document Intelligence, providing standardized access to historical payslips from Oracle PeopleSoft archives.

## 🏗️ Architecture Overview

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────────┐
│   React SPA     │───▶│  Azure Functions │───▶│    LLM Service      │
│   (Frontend)    │    │   (API Layer)    │    │ (Query Translation) │
└─────────────────┘    └──────────────────┘    └─────────────────────┘
         │                       │                         │
         │                       ▼                         ▼
         │              ┌──────────────────┐    ┌─────────────────────┐
         │              │  Canonical       │    │   SQL Database      │
         │              │  Schema Engine   │◀───│ (Oracle/SQL Server) │
         │              └──────────────────┘    └─────────────────────┘
         │                       │
         └─────────────────────────────────────────────┘
```

**Flow:**
1. User: *"Show me my T4 for 2024"*
2. LLM translates to: `SELECT * FROM tax_slips WHERE employee_id = 'EMP001' AND year = 2024 AND form_type = 'T4'`
3. Execute query against payroll database
4. Convert SQL results to canonical schema
5. Generate standardized PDF/JSON response

## 🎯 Key Features

- **🤖 AI-Powered Query Interface**: Natural language chat interface for intuitive payslip access
- **🗣️ Natural Language to SQL**: LLM translates user queries like "show me my T4" into precise SQL queries
- **📊 Direct Database Access**: Real-time access to Oracle PeopleSoft/SQL Server payroll data
- **📋 Canonical Schema**: Standardized JSON format for all payroll documents (T4, T4A, Pay Stubs)
- **📄 On-Demand PDF Generation**: Generate standardized PDFs from live database data
- **🔐 Modern Frontend**: React-based web application with Azure AD authentication
- **☁️ Serverless Architecture**: Azure Functions with managed identity for secure, scalable processing
- **✅ Compliance Ready**: Built-in security features for handling sensitive payroll data

### 🎯 Supported Document Types
- **Pay Stubs**: Regular payroll periods with earnings, deductions, taxes
- **T4 Slips**: Annual employment income tax slips  
- **T4A Slips**: Pension, retirement, annuity, and other income
- **Custom Reports**: Any payroll data accessible via SQL queries
## 🔧 Technology Stack

### Backend
- **Azure Functions** (.NET 8, Isolated Process Model)
- **Azure OpenAI Service** (GPT-4 for natural language to SQL translation)
- **SQL Server/Oracle** (Direct database connectivity for payroll data)
- **Azure Key Vault** (Secrets management)
- **iTextSharp** (PDF generation from live data)

### Frontend
- **React 18** with TypeScript
- **Fluent UI React Components**
- **Azure MSAL** (Authentication)
- **Axios** (HTTP client)

### Infrastructure
- **Azure Bicep** (Infrastructure as Code)
- **Azure Developer CLI** (Deployment automation)
- **Azure Static Web Apps** (Frontend hosting)

## 🚀 Quick Start

### Prerequisites

- [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli)
- [Azure Developer CLI (azd)](https://docs.microsoft.com/en-us/azure/developer/azure-developer-cli/)
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/)
- Azure subscription with appropriate permissions

### 1. Clone and Initialize

```bash
git clone <repository-url>
cd payroll-document-processing
azd init
```

### 2. Deploy with Simplified Blob Storage

```bash
# Set environment variables
azd env set AZURE_LOCATION eastus
azd env set AZURE_SUBSCRIPTION_ID <your-subscription-id>

# Provision Azure resources and deploy applications
azd up

# This will:
# 1. Create Azure resources using Bicep templates
# 2. Build and deploy the Function App  
# 3. Build and deploy the React frontend to Static Web Apps
# 4. Configure all necessary settings and managed identity
```

### 3. Upload Sample Data

```powershell
# Get storage account name from deployment
$storageAccount = azd env get-values --output json | ConvertFrom-Json | Select-Object -ExpandProperty AZURE_STORAGE_ACCOUNT_NAME

# Upload sample payslips for testing
.\scripts\upload-sample-data.ps1 -StorageAccountName $storageAccount -EmployeeId "EMP001" -Year 2024
```

### 4. Test the AI Query Interface

Once deployed, users can access payslips using natural language:

```
🤖 "Show me my January 2024 payslip"
🤖 "Get my most recent pay stub"  
🤖 "List all payslips from 2023"
🤖 "Find my December payslip"
```

The AI assistant will understand the request and provide direct access to payslips or lists of available periods.

### 5. Test API Endpoints

```powershell
# Get Function App URL
$functionUrl = azd env get-values --output json | ConvertFrom-Json | Select-Object -ExpandProperty AZURE_FUNCTION_URL

# Test natural language query
$queryRequest = @{
    query = "Show me my January 2024 payslip"
    employeeId = "EMP001"
    userId = "testuser@company.com"
} | ConvertTo-Json

Invoke-RestMethod -Uri "$functionUrl/api/payslip/query" -Method POST -Body $queryRequest -ContentType "application/json"
```

## 📖 Detailed Documentation

- **[AI Query Demo](docs/ai-query-demo.md)** - Complete guide to the natural language query interface
- **[Simplified Deployment Guide](docs/simplified-deployment.md)** - Complete setup instructions for blob storage architecture
## 📋 Canonical Payslip Schema

The solution uses a standardized schema for all payslip data:

```json
{
  \"employee\": {
    \"id\": \"string\",
    \"name\": \"string\",
    \"department\": \"string\",
    \"position\": \"string\",
    \"hireDate\": \"datetime\",
    \"address\": { ... }
  },
  \"payPeriod\": {
    \"startDate\": \"datetime\",
    \"endDate\": \"datetime\",
    \"payDate\": \"datetime\",
    \"frequency\": \"string\",
    \"periodNumber\": \"number\",
    \"year\": \"number\"
  },
  \"earnings\": [
    {
      \"type\": \"string\",
      \"description\": \"string\",
      \"hours\": \"number\",
      \"rate\": \"number\",
      \"currentAmount\": \"number\",
      \"yearToDateAmount\": \"number\"
    }
  ],
  \"deductions\": [...],
  \"taxes\": [...],
  \"summary\": {
    \"grossPay\": \"number\",
    \"totalDeductions\": \"number\",
    \"totalTaxes\": \"number\",
    \"netPay\": \"number\",
    \"yearToDateGross\": \"number\",
    \"yearToDateDeductions\": \"number\",
    \"yearToDateTaxes\": \"number\",
    \"yearToDateNet\": \"number\"
  },
  \"company\": { ... },
  \"metadata\": {
    \"sourceFormat\": \"string\",
    \"extractedAt\": \"datetime\",
    \"confidence\": \"number\",
    \"documentId\": \"string\",
    \"version\": \"string\",
    \"processingInfo\": { ... }
  }
}
```

## 🔐 Security Features

### Authentication & Authorization
- **Azure Active Directory** integration for user authentication
- **Role-Based Access Control** (RBAC) for fine-grained permissions
- **Managed Identity** for secure service-to-service communication

### Data Protection
- **Azure Key Vault** for secrets management
- **Encryption at rest** for all stored data
- **TLS 1.2+** for data in transit
- **HTTPS-only** communication

### Compliance
- **Audit logging** for all payslip access
- **Data retention policies** configurable per organizational requirements
- **Access validation** ensuring users can only access authorized payslips

## 📊 API Endpoints

### Payslip Processing
- `POST /api/payslip/process-blob` - Process payslip from blob storage
- `GET /api/payslip/historical/{employeeId}` - Get historical payslip as standardized PDF
- `GET /api/payslip/available/{employeeId}` - List available payslips for employee
- `POST /api/payslip/generate` - Generate standardized PDF from canonical data

### Health & Monitoring
- `GET /api/health` - Health check endpoint

## 🛠️ Development

### Local Development Setup

1. **Function App Development:**
```bash
cd src/functions
dotnet restore
func start --cors "*"
```

2. **Frontend Development:**
```bash
cd src/frontend
npm install
npm start
```

3. **Local Testing:**
- Use Azure Storage Emulator for blob storage
- Configure local.settings.json with development values
- Mock Oracle integration for testing

### Running Tests

```bash
# Backend tests
cd src/functions
dotnet test

# Frontend tests
cd src/frontend
npm test
```

## 📈 Monitoring & Observability

### Application Insights
- Performance monitoring
- Error tracking
- Usage analytics
- Custom telemetry

### Logging
- Structured logging using ILogger
- Correlation IDs for request tracking
- Security audit logs

### Alerts
- Function execution failures
- High error rates
- Performance degradation
- Security events

## 🔄 CI/CD Pipeline

The solution includes GitHub Actions workflows for automated deployment:

1. **Infrastructure:** Bicep template validation and deployment
2. **Backend:** Function App build, test, and deployment
3. **Frontend:** React app build and deployment to Static Web Apps

## 📚 Additional Resources

- [Azure AI Document Intelligence Documentation](https://docs.microsoft.com/en-us/azure/applied-ai-services/form-recognizer/)
- [Azure Functions Best Practices](https://docs.microsoft.com/en-us/azure/azure-functions/functions-best-practices)
- [Azure Static Web Apps Documentation](https://docs.microsoft.com/en-us/azure/static-web-apps/)
- [Bicep Documentation](https://docs.microsoft.com/en-us/azure/azure-resource-manager/bicep/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in this repository
- Contact the development team
- Review the troubleshooting guide in `/docs/troubleshooting.md`