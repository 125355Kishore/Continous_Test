# Test Coverage Analyser

AI-powered test coverage analyser for Gherkin feature files using Azure OpenAI GPT-4.

## Features

- 📝 Parse Gherkin `.feature` files from any directory
- 🤖 AI-powered analysis using Azure OpenAI GPT-4
- 🔍 Identify impacted tests that need attention
- 💡 Suggest new test scenarios to improve coverage
- 🎨 Beautiful React GUI to visualize results
- 📊 Export analysis results as JSON
- 🔄 Mock mode for testing without API calls

## Architecture

This is a monorepo containing:
- **Backend** (`packages/backend`): TypeScript/Node.js API with Express
- **Frontend** (`packages/frontend`): React + Vite GUI

## Prerequisites

- Node.js 18+ and npm
- OpenAI API key (optional for mock mode)

## Installation

1. Clone the repository:
```powershell
cd c:\Repositories\coverage-analyser
```

2. Install dependencies:
```powershell
npm install
```

3. Configure environment variables:
```powershell
Copy-Item .env.example .env
```

Edit `.env` and add your Azure OpenAI configuration:
```
AZURE_OPENAI_API_KEY=your-azure-openai-api-key
AZURE_OPENAI_API_URL=https://<your-resource>.openai.azure.com/openai/deployments/<deployment-name>/chat/completions?api-version=<api-version>
AZURE_OPENAI_API_VERSION=2024-12-01-preview
AZURE_OPENAI_MODEL=<deployment-name>
PORT=3001
```

## Usage

### Development Mode

Run both backend and frontend in development mode:

```powershell
npm run dev
```

This will start:
- Backend API at `http://localhost:3001`
- Frontend GUI at `http://localhost:3000`

### Running Backend Only

```powershell
npm run dev --workspace=backend
```

### Running Frontend Only

```powershell
npm run dev --workspace=frontend
```

### Building for Production

```powershell
npm run build
```

### Running Tests

```powershell
npm test
```

## How to Use the GUI

1. Open `http://localhost:3000` in your browser
2. Enter the absolute path to your feature files directory (e.g., `C:\projects\my-tests\features`)
3. Optionally provide analysis context (e.g., "Recent changes to login functionality")
4. Check "Use mock analysis" if you want to test without OpenAI API calls
5. Click "Analyse Coverage"
6. View results in the Impacted Tests and Suggested Scenarios tabs
7. Export results as JSON if needed

## API Endpoints

### `POST /api/analyse/path`
Analyse feature files from a local directory.

**Request body:**
```json
{
  "path": "C:\\projects\\tests\\features",
  "context": "Focus on security tests",
  "useMock": false
}
```

**Response:**
```json
{
  "timestamp": "2025-11-30T10:00:00.000Z",
  "features": 5,
  "scenarios": 23,
  "impactedTests": [...],
  "suggestedScenarios": [...],
  "model": "gpt-4",
  "metadata": {
    "processingTime": 2345,
    "tokenUsage": 1234
  }
}
```

### `GET /api/analyse/status`
Check analyser status and OpenAI configuration.

### `GET /api/health`
Health check endpoint.

## Example Feature Files

Sample feature files are provided in `examples/features/`:
- `login.feature` - User authentication scenarios
- `checkout.feature` - E-commerce checkout scenarios

Test the analyser with these examples:

```powershell
# Point the GUI to: C:\Repositories\coverage-analyser\examples\features
```

## Project Structure

```
coverage-analyser/
├── packages/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── index.ts              # Express server
│   │   │   ├── parser/
│   │   │   │   └── gherkin-parser.ts # Feature file parser
│   │   │   ├── analyser/
│   │   │   │   └── coverage-analyser.ts # OpenAI integration
│   │   │   └── routes/
│   │   │       └── analyse.ts        # API routes
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── frontend/
│       ├── src/
│       │   ├── App.tsx               # Main app component
│       │   ├── components/
│       │   │   ├── AnalysisForm.tsx  # Input form
│       │   │   ├── ResultsDisplay.tsx # Results viewer
│       │   │   └── StatusBanner.tsx  # Status indicator
│       │   └── types.ts              # TypeScript types
│       ├── package.json
│       └── vite.config.ts
├── examples/
│   └── features/                     # Sample .feature files
├── package.json                      # Root package (workspaces)
└── .env.example                      # Environment template
```

## Configuration

### Environment Variables

- `AZURE_OPENAI_API_KEY` - Your Azure OpenAI API key
- `AZURE_OPENAI_API_URL` - Your Azure OpenAI endpoint URL
- `AZURE_OPENAI_API_VERSION` - Azure OpenAI API version
- `AZURE_OPENAI_MODEL` - Azure OpenAI deployment name
- `PORT` - Backend server port (default: 3001)

### Mock Mode

If you don't have an OpenAI API key or want to test the system, enable mock mode:
- Check "Use mock analysis" in the GUI, or
- Set `useMock: true` in API requests

Mock mode returns sample analysis results without calling OpenAI.

## Development

### Adding New Features

1. Backend changes: Edit files in `packages/backend/src/`
2. Frontend changes: Edit files in `packages/frontend/src/`
3. Run tests: `npm test`
4. Build: `npm run build`

### Testing with Your Own Feature Files

1. Point the GUI to your feature files directory
2. Provide context about recent changes or focus areas
3. Review impacted tests and suggested scenarios
4. Export results for documentation

## Troubleshooting

### "OPENAI_API_KEY is not configured"
- Add your API key to `.env` file, or
- Enable mock mode for testing

### "No feature files found"
- Verify the path is correct and absolute
- Ensure `.feature` files exist in the directory
- Check file permissions

### "Cannot find module" errors
- Run `npm install` in the root directory
- Ensure all workspace packages are installed

## Next Steps

Potential enhancements:
- File upload support (drag & drop feature files)
- Multiple AI model support (GPT-3.5, Claude, etc.)
- Test execution mapping (link scenarios to actual test code)
- Coverage gap visualization
- Historical analysis tracking
- Batch processing for large projects
- CI/CD integration (GitHub Actions, Jenkins)
- Role-based access control for teams
- Caching to reduce API costs

## License

MIT

## Contributing

Contributions welcome! Please open an issue or submit a pull request.
