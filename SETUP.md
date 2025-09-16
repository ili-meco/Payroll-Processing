# Development Setup Guide

## Prerequisites

- .NET 8 SDK
- Node.js 18+ and npm
- Azure Functions Core Tools
- Azure CLI (for deployment)

## Quick Start

### 1. Clone and Setup

```bash
git clone <repository-url>
cd payroll-document-processing
```

### 2. Backend Setup

```bash
cd src/functions
cp local.settings.json.template local.settings.json
# Edit local.settings.json and add your GitHub token
dotnet restore
```

### 3. Frontend Setup

```bash
cd src/frontend
npm install
```

### 4. Run Development Environment

**Terminal 1 - Backend:**
```bash
cd src/functions
func start --cors "*"
```

**Terminal 2 - Frontend:**
```bash
cd src/frontend
npm start
```

## Environment Configuration

### Backend Configuration (`src/functions/local.settings.json`)

Copy `local.settings.json.template` to `local.settings.json` and configure:

- `GITHUB_TOKEN`: Your GitHub personal access token for LLM access
- Other Azure connection strings as needed

### Frontend Configuration (`src/frontend/src/config.ts`)

Default configuration points to localhost:7071 for development.

## Build for Production

### Backend
```bash
cd src/functions
dotnet publish
```

### Frontend
```bash
cd src/frontend
npm run build
```

## Deployment

See `docs/deployment.md` for Azure deployment instructions using Azure Developer CLI (azd).

## Key Files

- `src/functions/local.settings.json.template` - Backend configuration template
- `infra/main.bicep` - Azure infrastructure as code
- `azure.yaml` - Azure Developer CLI configuration
- `.gitignore` - Comprehensive ignore rules for .NET, Node.js, and Azure projects