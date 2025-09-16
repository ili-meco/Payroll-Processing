# Deployment Guide

This guide provides detailed instructions for deploying the Payroll Document Processing solution to Azure.

## Prerequisites

### Required Tools
- [Azure CLI 2.50+](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli)
- [Azure Developer CLI (azd)](https://docs.microsoft.com/en-us/azure/developer/azure-developer-cli/install-azd)
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js 18+](https://nodejs.org/)

### Azure Permissions
Your Azure account needs the following permissions:
- **Contributor** role on the target subscription
- **User Access Administrator** role (for RBAC assignments)
- Ability to create service principals
- Ability to register applications in Azure AD

### Oracle PeopleSoft Access
- Oracle database connection details
- Service account with read access to payroll tables
- Network connectivity from Azure to Oracle (VPN/ExpressRoute if on-premises)

## Step-by-Step Deployment

### 1. Environment Setup

```bash
# Clone the repository
git clone <repository-url>
cd payroll-document-processing

# Initialize azd
azd init

# Authenticate with Azure
az login
azd auth login
```

### 2. Configure Environment Variables

```bash
# Set basic configuration
azd env set AZURE_LOCATION eastus
azd env set AZURE_SUBSCRIPTION_ID <your-subscription-id>

# Optional: Set environment name (default: random)
azd env set AZURE_ENV_NAME payroll-prod

# Oracle configuration (passwords will be set in Key Vault later)
azd env set ORACLE_SERVER <oracle-server-fqdn>
azd env set ORACLE_PORT 1521
azd env set ORACLE_SERVICE_NAME <oracle-service-name>
azd env set ORACLE_USERNAME <service-account-username>
```

### 3. Deploy Infrastructure

```bash
# Deploy Azure resources
azd provision

# This creates:
# - Resource Group
# - Storage Account (documents, processed files, templates)
# - Key Vault (secrets management)
# - Document Intelligence (AI processing)
# - Function App (API backend)
# - Static Web App (frontend)
# - Application Insights (monitoring)
# - Managed Identity (secure authentication)
```

### 4. Configure Secrets

After infrastructure deployment, add sensitive configuration:

```bash
# Get deployment outputs
azd env get-values

# Set Oracle password in Key Vault
KEYVAULT_NAME=$(azd env get-values | grep AZURE_KEY_VAULT_NAME | cut -d'=' -f2)

az keyvault secret set \
  --vault-name $KEYVAULT_NAME \
  --name "oracle-connection-string" \
  --value "Data Source=$ORACLE_SERVER:$ORACLE_PORT/$ORACLE_SERVICE_NAME;User Id=$ORACLE_USERNAME;Password=<oracle-password>;"
```

### 5. Deploy Applications

```bash
# Deploy both Function App and Static Web App
azd deploy

# This will:
# 1. Build the .NET Function App
# 2. Deploy to Azure Functions
# 3. Build the React application
# 4. Deploy to Azure Static Web Apps
# 5. Configure all necessary app settings
```

### 6. Configure Azure AD Application

Create an Azure AD application for frontend authentication:

```bash
# Create AD application
APP_ID=$(az ad app create \
  --display-name "Payroll Document Processing" \
  --web-redirect-uris "https://<static-web-app-url>" \
  --query appId -o tsv)

# Create service principal
az ad sp create --id $APP_ID

# Update frontend configuration
STATIC_WEB_APP_NAME=$(azd env get-values | grep AZURE_STATIC_WEB_APP_NAME | cut -d'=' -f2)

az staticwebapp appsettings set \
  --name $STATIC_WEB_APP_NAME \
  --setting-names REACT_APP_CLIENT_ID=$APP_ID
```

### 7. Configure Oracle Database Access

If Oracle is on-premises, configure network connectivity:

```bash
# Option 1: Configure VNet integration (if Oracle is accessible via private network)
az functionapp vnet-integration add \
  --name $FUNCTION_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --vnet <vnet-name> \
  --subnet <subnet-name>

# Option 2: Configure IP firewall rules (if Oracle allows specific IPs)
# Get Function App outbound IPs and add to Oracle firewall
```

### 8. Upload PDF Templates

Upload standardized payslip templates to storage:

```bash
# Get storage account details
STORAGE_ACCOUNT=$(azd env get-values | grep AZURE_STORAGE_ACCOUNT_NAME | cut -d'=' -f2)

# Upload default template
az storage blob upload \
  --account-name $STORAGE_ACCOUNT \
  --container-name templates \
  --name default-payslip-template.pdf \
  --file templates/default-payslip-template.pdf \
  --auth-mode login
```

### 9. Verify Deployment

```bash
# Check health endpoint
FUNCTION_URL=$(azd env get-values | grep SERVICE_API_URI | cut -d'=' -f2)
curl $FUNCTION_URL/api/health

# Check frontend
FRONTEND_URL=$(azd env get-values | grep SERVICE_WEB_URI | cut -d'=' -f2)
echo "Frontend available at: $FRONTEND_URL"
```

## Post-Deployment Configuration

### 1. RBAC Configuration

Assign appropriate roles to users:

```bash
# Get user/group object IDs
USER_ID=$(az ad user show --id <user-email> --query id -o tsv)
HR_GROUP_ID=$(az ad group show --group <hr-group-name> --query id -o tsv)

# Assign roles at resource group level
az role assignment create \
  --assignee $USER_ID \
  --role "Payroll Document Reader" \
  --resource-group $RESOURCE_GROUP

az role assignment create \
  --assignee $HR_GROUP_ID \
  --role "Payroll Document Administrator" \
  --resource-group $RESOURCE_GROUP
```

### 2. Monitoring Setup

Configure alerts and notifications:

```bash
# Create action group for notifications
az monitor action-group create \
  --name "payroll-alerts" \
  --resource-group $RESOURCE_GROUP \
  --short-name "payroll" \
  --email <admin-email>

# Create alert rules
az monitor metrics alert create \
  --name "Function App Errors" \
  --resource-group $RESOURCE_GROUP \
  --scopes $FUNCTION_APP_ID \
  --condition "count exceptions > 5" \
  --window-size 5m \
  --evaluation-frequency 1m \
  --action-groups "payroll-alerts"
```

### 3. Backup Configuration

Set up backup policies:

```bash
# Configure Storage Account backup
az backup policy create \
  --policy backup-policy.json \
  --resource-group $RESOURCE_GROUP \
  --vault-name backup-vault

# Configure database backup (if applicable)
az sql db ltr-policy set \
  --resource-group $RESOURCE_GROUP \
  --server $SQL_SERVER \
  --database $DATABASE \
  --weekly-retention P4W \
  --monthly-retention P12M \
  --yearly-retention P5Y
```

## Environment-Specific Configurations

### Development Environment

```bash
# Set development-specific settings
azd env set ENVIRONMENT_NAME development
azd env set LOG_LEVEL Debug
azd env set ENABLE_CORS true
```

### Production Environment

```bash
# Set production-specific settings
azd env set ENVIRONMENT_NAME production
azd env set LOG_LEVEL Information
azd env set ENABLE_DETAILED_ERRORS false

# Enable advanced security features
azd env set REQUIRE_SSL true
azd env set MINIMUM_TLS_VERSION 1.2
```

## Troubleshooting

### Common Issues

1. **Function App Won't Start**
   ```bash
   # Check logs
   az functionapp log tail --name $FUNCTION_APP_NAME --resource-group $RESOURCE_GROUP
   
   # Verify app settings
   az functionapp config appsettings list --name $FUNCTION_APP_NAME --resource-group $RESOURCE_GROUP
   ```

2. **Oracle Connection Issues**
   ```bash
   # Test connection from Function App
   az functionapp run --name $FUNCTION_APP_NAME --resource-group $RESOURCE_GROUP --script "test-oracle-connection.csx"
   ```

3. **Document Intelligence Errors**
   ```bash
   # Check service status
   az cognitiveservices account show --name $DOCUMENT_INTELLIGENCE_NAME --resource-group $RESOURCE_GROUP
   
   # Verify permissions
   az role assignment list --assignee $MANAGED_IDENTITY_ID --all
   ```

### Performance Optimization

1. **Function App Scaling**
   ```bash
   # Configure always-on (Premium plan)
   az functionapp config set --name $FUNCTION_APP_NAME --resource-group $RESOURCE_GROUP --always-on true
   
   # Set maximum scale-out
   az functionapp plan update --name $APP_SERVICE_PLAN --resource-group $RESOURCE_GROUP --max-burst 20
   ```

2. **Storage Optimization**
   ```bash
   # Enable storage analytics
   az storage logging update --account-name $STORAGE_ACCOUNT --log rwd --retention 7 --services b
   
   # Configure lifecycle management
   az storage account management-policy create --account-name $STORAGE_ACCOUNT --policy lifecycle-policy.json
   ```

## Security Hardening

### 1. Network Security

```bash
# Restrict Function App access
az functionapp config access-restriction add \
  --name $FUNCTION_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --rule-name "office-network" \
  --action Allow \
  --ip-address <office-ip-range>

# Enable HTTPS only
az functionapp update --name $FUNCTION_APP_NAME --resource-group $RESOURCE_GROUP --https-only true
```

### 2. Key Vault Access

```bash
# Configure Key Vault access policies
az keyvault set-policy \
  --name $KEYVAULT_NAME \
  --object-id $MANAGED_IDENTITY_ID \
  --secret-permissions get list

# Enable Key Vault logging
az monitor diagnostic-settings create \
  --name "keyvault-logs" \
  --resource $KEYVAULT_ID \
  --logs '[{\"category\":\"AuditEvent\",\"enabled\":true}]' \
  --workspace $LOG_ANALYTICS_WORKSPACE
```

### 3. Compliance Features

```bash
# Enable audit logging
az storage logging update \
  --account-name $STORAGE_ACCOUNT \
  --log rwd \
  --retention 2555 \
  --services bqt

# Configure data retention
az functionapp config appsettings set \
  --name $FUNCTION_APP_NAME \
  --resource-group $RESOURCE_GROUP \
  --settings DATA_RETENTION_DAYS=2555
```

## Maintenance

### Regular Tasks

1. **Update Dependencies**
   ```bash
   # Update Function App runtime
   az functionapp config set --name $FUNCTION_APP_NAME --resource-group $RESOURCE_GROUP --functions-version ~4
   
   # Update NuGet packages
   cd src/functions
   dotnet list package --outdated
   dotnet update
   ```

2. **Monitor Resource Usage**
   ```bash
   # Check storage usage
   az storage account show-usage --name $STORAGE_ACCOUNT
   
   # Review Function App metrics
   az monitor metrics list --resource $FUNCTION_APP_ID --metric "FunctionExecutionCount,FunctionExecutionUnits"
   ```

3. **Review Security**
   ```bash
   # Check access logs
   az monitor activity-log list --resource-group $RESOURCE_GROUP --start-time 2024-01-01
   
   # Validate RBAC assignments
   az role assignment list --resource-group $RESOURCE_GROUP
   ```

This deployment guide ensures a secure, scalable, and maintainable installation of the Payroll Document Processing solution.