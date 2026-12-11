# Test Coverage Analyser

AI-powered test coverage analyser for Gherkin feature files using Azure OpenAI GPT-4.

## Features

- Parse Gherkin `.feature` files from any directory
- - AI-powered analysis using Azure OpenAI GPT-4
  - - Identify impacted tests that need attention
    - - Suggest new test scenarios to improve coverage
      - - React GUI to visualize results
        - - Export analysis results as JSON
          - - Mock mode for testing without API calls
           
            - ## Architecture
           
            - This is a monorepo containing:
            - - **Backend** (`packages/backend`): TypeScript/Node.js API with Express
              - - **Frontend** (`packages/frontend`): React + Vite GUI
               
                - ## Prerequisites
               
                - - Node.js 18+ and npm
                  - - OpenAI API key (optional for mock mode)
                   
                    - ## Installation
                   
                    - 1. Clone the repository:
                      2. ```powershell
                         cd c:\Repositories\coverage-analyser
                         ```

                         2. Install dependencies:
                         3. ```powershell
                            npm install
                            ```

                            3. Configure environment variables:
                            4. ```powershell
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
                               - - Frontend GUI at `http://localhost:3000`
                                
                                 - ### Running Backend Only
                                
                                 - ```powershell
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

                                   1. Open `http://localhost:3000`
                                   2. 2. Enter the absolute path to your feature files directory (e.g., `C:\projects\my-tests\features`)
                                      3. 3. Optionally provide analysis context (e.g., "Recent changes to login functionality")
                                         4. 4. Check "Use mock analysis" if you want to test without OpenAI API calls
                                            5. 5. Click "Analyse Coverage"
                                               6. 6. View results in the Impacted Tests and Suggested Scenarios tabs
                                                  7. 7. Export results as JSON if needed
                                                    
                                                     8. ## API Endpoints
                                                    
                                                     9. ### `POST /api/analyse/path`
                                                     10. Analyse feature files from a local directory.
                                                    
                                                     11. **Request body:**
                                                     12. ```json
                                                         {
                                                           "path": "C:\\projects\\tests\\features",
                                                           "context": "Focus on security tests",
                                                           "useMock": false
                                                         }
                                                         ```

                                                         **Response:** JSON containing analysis timestamp, feature/scenario counts, impacted tests, suggested scenarios, and model metadata.

                                                         ### `GET /api/analyse/status`
                                                         Check analyser status and OpenAI configuration.

                                                         ### `POST /api/map/build`
                                                         Build an application-code to test-code and Gherkin scenario map.

                                                         **Request body:**
                                                         ```json
                                                         {
                                                           "featurePath": "C:\\projects\\tests\\features",
                                                           "appPath": "C:\\projects\\application",
                                                           "testPath": "C:\\projects\\automation-tests",
                                                           "changedFiles": ["src/components/AccountForm.tsx"]
                                                         }
                                                         ```

                                                         The response groups relevant test files and scenarios for each changed application file, with a confidence score and matching reasons.

                                                         ### `GET /api/health`
                                                         Health check endpoint.

                                                         ## Example Feature Files

                                                         Sample feature files are provided in `examples/features/`:
                                                         - `login.feature` - User authentication scenarios
                                                         - - `checkout.feature` - E-commerce checkout scenarios
                                                          
                                                           - Test the analyser with these examples:
                                                           - ```powershell
                                                             # Point the GUI to: C:\Repositories\coverage-analyser\examples\features
                                                             ```

                                                             ## Project Structure

                                                             ```
                                                             coverage-analyser/
                                                             ├── packages/
                                                             │   ├── backend/
                                                             │   │   ├── src/
                                                             │   │   │   ├── index.ts
                                                             │   │   │   ├── parser/gherkin-parser.ts
                                                             │   │   │   ├── analyser/coverage-analyser.ts
                                                             │   │   │   └── routes/analyse.ts
                                                             │   │   ├── package.json
                                                             │   │   └── tsconfig.json
                                                             │   └── frontend/
                                                             │       ├── src/
                                                             │       │   ├── App.tsx
                                                             │       │   ├── components/
                                                             │       │   │   ├── AnalysisForm.tsx
                                                             │       │   │   ├── ResultsDisplay.tsx
                                                             │       │   │   └── StatusBanner.tsx
                                                             │       │   ├── types.ts
                                                             │       │   └── vite.config.ts
                                                             ├── examples/features/
                                                             ├── scripts/build-test-selection.js
                                                             ├── package.json
                                                             └── .env.example
                                                             ```

                                                             ## Configuration

                                                             ### Environment Variables

                                                             - `AZURE_OPENAI_API_KEY` - Your Azure OpenAI API key
                                                             - - `AZURE_OPENAI_API_URL` - Your Azure OpenAI endpoint URL
                                                               - - `AZURE_OPENAI_API_VERSION` - Azure OpenAI API version
                                                                 - - `AZURE_OPENAI_MODEL` - Azure OpenAI deployment name
                                                                   - - `PORT` - Backend server port (default: 3001)
                                                                    
                                                                     - ### Mock Mode
                                                                    
                                                                     - If you don't have an OpenAI API key or want to test the system, enable mock mode:

AI-powered test coverage analyser for Gherkin feature files using Azure OpenAI GPT-4.

## Features

- Parse Gherkin feature files from any directory
- AI-powered analysis using Azure OpenAI GPT-4
- Identify impacted tests that need attention
- Suggest new test scenarios to improve coverage
- React GUI to visualize results
- Export analysis results as JSON
- Mock mode for testing without API calls

## Architecture

This is a monorepo containing:
- Backend (packages/backend): TypeScript/Node.js API with Express
- Frontend (packages/frontend): React + Vite GUI

## Prerequisites

- Node.js 18+ and npm
- OpenAI API key (optional for mock mode)

## Installation

1. Clone the repository and change into the project directory.
2. Install dependencies with npm install.
3. Copy .env.example to .env and configure the Azure OpenAI variables:
   - AZURE_OPENAI_API_KEY
   - AZURE_OPENAI_API_URL
   - AZURE_OPENAI_API_VERSION (default example: 2024-12-01-preview)
   - AZURE_OPENAI_MODEL
   - PORT (default: 3001)

## Usage

### Development Mode

Run npm run dev to start both packages:
- Backend API at http://localhost:3001
- Frontend GUI at http://localhost:3000

### Running Backend Only

Run npm run dev --workspace=backend.

### Running Frontend Only

Run npm run dev --workspace=frontend.

### Building for Production

Run npm run build.

### Running Tests

Run npm test.

## How to Use the GUI

1. Open http://localhost:3000.
2. Enter the absolute path to your feature files directory.
3. Optionally provide analysis context, such as recent changes to login functionality.
4. Check Use mock analysis to test without OpenAI API calls.
5. Click Analyse Coverage.
6. View results in the Impacted Tests and Suggested Scenarios tabs.
7. Export results as JSON if needed.

## API Endpoints

### POST /api/analyse/path

Analyse feature files from a local directory. The request accepts a path, optional context, and useMock boolean. The response includes a timestamp, feature and scenario counts, impacted tests, suggested scenarios, model, and processing metadata.

### GET /api/analyse/status

Check analyser status and OpenAI configuration.

### POST /api/map/build

Build an application-code to test-code and Gherkin scenario map.

Example request:

    {
      "featurePath": "C:\projects\tests\features",
      "appPath": "C:\projects\application",
      "testPath": "C:\projects\automation-tests",
      "changedFiles": ["src/components/AccountForm.tsx"]
    }

The response groups relevant test files and scenarios for each changed application file, with a confidence score and matching reasons.

### GET /api/health

Health check endpoint.

## Example Feature Files

Sample feature files are provided in examples/features/:
- login.feature - User authentication scenarios
- checkout.feature - E-commerce checkout scenarios

To test the analyser with these examples, point the GUI to the absolute path of examples/features.

## Project Structure

- packages/backend contains the TypeScript API, parser, analyser, and routes.
- packages/frontend contains the React application and components.
- examples/features contains sample Gherkin files.
- scripts/build-test-selection.js creates the CI test selection.
- package.json defines the npm workspaces and scripts.

## Configuration

### Environment Variables

- AZURE_OPENAI_API_KEY - Your Azure OpenAI API key
- AZURE_OPENAI_API_URL - Your Azure OpenAI endpoint URL
- AZURE_OPENAI_API_VERSION - Azure OpenAI API version
- AZURE_OPENAI_MODEL - Your Azure OpenAI deployment name
- PORT - Backend server port (default: 3001)

### Mock Mode

If you do not have an OpenAI API key or want to test the system, enable Use mock analysis in the GUI or set useMock to true in API requests. Mock mode returns sample analysis results without calling OpenAI.

## Development

### Adding New Features

1. Backend changes: edit files in packages/backend/src/.
2. Frontend changes: edit files in packages/frontend/src/.
3. Run tests with npm test.
4. Build with npm run build.

### Testing with Your Own Feature Files

1. Point the GUI to your feature files directory.
2. Provide context about recent changes or focus areas.
3. Review impacted tests and suggested scenarios.
4. Export results for documentation.

## Troubleshooting

### OPENAI_API_KEY is not configured

Add your API key to the .env file, or enable mock mode for testing.

### No feature files found

Verify the path is correct and absolute, ensure .feature files exist in the directory, and check file permissions.

### Cannot find module errors

Run npm install in the root directory and ensure all workspace packages are installed.

## Next Steps

Potential enhancements include file upload support, multiple AI model support, coverage gap visualization, historical analysis tracking, batch processing, role-based access control, and caching to reduce API costs.

## CI/CD impacted-test execution

The Application UI automation GitHub Actions workflow runs automatically for pull requests targeting main and pushes to main. It can also be started manually with an optional baseline commit or branch.

For each run, the workflow detects changed application files, starts the app, maps changed files to automation scenarios, runs high-confidence impacted tests, and falls back to the full suite if mapping is incomplete. It uploads the test map, test selection, reports, and application logs as artifacts.

## License

MIT

## Contributing

Contributions welcome! Please open an issue or submit a pull request.
