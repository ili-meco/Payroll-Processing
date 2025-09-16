# 🤖 LLM Integration Setup Guide

## ✅ What's Been Added

Your demo now supports **real LLM integration** using GitHub Models! Here's what changed:

### 🔧 **Technical Updates**
- ✅ **Azure.AI.Inference SDK** integrated (v1.0.0-beta.5)
- ✅ **GitHub Models endpoint** configured (`https://models.github.ai/inference`)
- ✅ **GPT-4.1-mini model** selected for cost-effective SQL generation
- ✅ **Fallback pattern matching** maintained for when LLM is unavailable
- ✅ **Error handling** with graceful degradation

### 📋 **Code Changes**
- ✅ `SqlQueryGeneratorService.cs` - Now uses real LLM with fallback
- ✅ `Program.cs` - Added IConfiguration injection
- ✅ `local.settings.json` - Added GITHUB_TOKEN placeholder
- ✅ Build successful with all dependencies

## 🚀 **Setup Instructions**

### 1. **Get Your GitHub Token**

You need a GitHub Personal Access Token to use GitHub Models:

1. **Go to GitHub Settings**: https://github.com/settings/tokens
2. **Click "Generate new token (classic)"**
3. **Set expiration**: 90 days (or as needed)
4. **Select scopes**: Check `read:models` or `models:read` (for GitHub Models access)
5. **Copy the token** (save it securely!)

### 2. **Configure the Token**

Choose one of these methods:

#### **Option A: Environment Variable (Recommended)**
```powershell
# In PowerShell
$env:GITHUB_TOKEN = "your_github_token_here"

# Or permanently (requires restart)
[Environment]::SetEnvironmentVariable("GITHUB_TOKEN", "your_token_here", "User")
```

#### **Option B: Local Settings File**
Edit `c:\TD - HR\src\functions\local.settings.json`:
```json
{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "UseDevelopmentStorage=true",
    "FUNCTIONS_WORKER_RUNTIME": "dotnet-isolated",
    "GITHUB_TOKEN": "your_github_token_here"
  }
}
```

### 3. **Start the Services**

```powershell
# Terminal 1: Start Functions (Backend)
cd "c:\TD - HR\src\functions"
func start --cors "*"

# Terminal 2: Start Frontend  
cd "c:\TD - HR\src\frontend"
npm start
```

## 🎯 **How It Works**

### **With GitHub Token Configured:**
```
User: "Show me my T4 for 2024"
    ↓
LLM (GPT-4.1-mini): Analyzes query + database schema
    ↓
Generated SQL: SELECT emp.employee_id, t4.tax_year, t4.employment_income...
    ↓
Response: Real AI-generated SQL + explanation
```

### **Without GitHub Token (Fallback):**
```
User: "Show me my T4 for 2024"
    ↓
Pattern Matching: Recognizes "t4" + "2024" keywords
    ↓
Generated SQL: Pre-defined T4 query template
    ↓
Response: Pattern-matched SQL + fallback explanation
```

## 📊 **Cost Information**

**GitHub Models Pricing** (GPT-4.1-mini):
- **Cost**: $0.7 per 1M tokens
- **Typical query**: ~100 tokens input + ~200 tokens output = 300 tokens
- **Cost per query**: ~$0.0002 (0.02 cents)
- **1000 demo queries**: ~$0.20

**Free tier**: GitHub Models may include free usage quotas!

## 🧪 **Testing the Integration**

### **Test Queries to Try:**

| Query | Expected Behavior |
|-------|-------------------|
| `"Show me my T4 for 2024"` | LLM generates sophisticated T4 tax slip query |
| `"Get my payslips from January"` | LLM creates date-filtered payslip query |
| `"List all my overtime hours this year"` | LLM generates complex overtime calculation |
| `"What was my total CPP contribution?"` | LLM sums CPP contributions across periods |

### **Debug Information:**

The API response includes:
- **Original Query**: What the user typed
- **Generated SQL**: The LLM-created or pattern-matched SQL
- **Explanation**: How the translation was performed
- **Confidence**: How certain the system is about the translation
- **Sample Data**: Mock results showing what would be returned

## 🔧 **Troubleshooting**

### **"Using pattern matching fallback - GITHUB_TOKEN not configured"**
- **Solution**: Set up your GitHub token (see setup instructions above)

### **"LLM Error (using fallback)"**
- **Cause**: Network issue, invalid token, or rate limiting
- **Solution**: Check token validity, internet connection, or wait for rate limit reset

### **SQL looks wrong**
- **Solution**: The LLM learns from your feedback - in production you'd fine-tune the system prompt

## 🚀 **Production Considerations**

For production deployment:

1. **Security**: Store GitHub token in Azure Key Vault
2. **Rate Limiting**: Add request throttling and caching
3. **Schema Training**: Provide your actual database schema to LLM
4. **SQL Validation**: Add SQL parsing and validation before execution
5. **User Context**: Add user authentication and data filtering
6. **Monitoring**: Track LLM usage, costs, and performance

## 🎉 **Success!**

Your demo now supports both:
- ✅ **Real LLM integration** when GitHub token is configured
- ✅ **Pattern matching fallback** when LLM is unavailable
- ✅ **Graceful error handling** for production-ready behavior

Ready to test your intelligent SQL generation! 🤖✨