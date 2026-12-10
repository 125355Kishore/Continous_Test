import { Router, Request, Response } from 'express';
import multer from 'multer';
import { GherkinParser } from '../parser/gherkin-parser';
import { CoverageAnalyser } from '../analyser/coverage-analyser';
import { existsSync } from 'fs';

const router = Router();
const upload = multer({ dest: 'uploads/' });

interface AnalyseRequest {
  path?: string;
  context?: string;
  useMock?: boolean;
}

// Analyse feature files from a local path
router.post('/path', async (req: Request, res: Response) => {
  try {
    const { path, context, useMock } = req.body as AnalyseRequest;

    if (!path) {
      return res.status(400).json({ error: 'Path is required' });
    }

    if (!existsSync(path)) {
      return res.status(404).json({ error: 'Path does not exist' });
    }

    // Parse feature files
    const parser = new GherkinParser();
    const features = parser.parseDirectory(path);

    if (features.length === 0) {
      return res.status(404).json({ error: 'No feature files found in the specified path' });
    }

    // Analyse coverage
    const azureKey = process.env.AZURE_OPENAI_API_KEY;
    const azureEndpoint = process.env.AZURE_OPENAI_API_URL;
    const azureApiVersion = process.env.AZURE_OPENAI_API_VERSION;
    const azureModel = process.env.AZURE_OPENAI_MODEL;
    const hasAzureConfig = !!azureKey && !!azureEndpoint && !!azureApiVersion && !!azureModel;

    console.log('Azure OpenAI validation:', {
      hasAzureConfig,
      endpoint: azureEndpoint ? `${azureEndpoint.substring(0, 60)}...` : 'undefined',
      apiVersion: azureApiVersion,
      model: azureModel,
    });

    if (!hasAzureConfig && !useMock) {
      return res.status(500).json({ 
        error: 'Azure OpenAI configuration is not complete. Set useMock=true to use mock analysis.' 
      });
    }

    const analyser = useMock || !hasAzureConfig 
      ? new CoverageAnalyser('mock') 
      : new CoverageAnalyser({
          apiKey: azureKey!,
          endpoint: azureEndpoint!,
          apiVersion: azureApiVersion!,
          deployment: azureModel!,
        });
    
    const result = useMock || !hasAzureConfig
      ? await analyser.analyseMock(features)
      : await analyser.analyse(features, context);

    console.log('Analysis result:', {
      success: !!result,
      hasImpactedTests: !!result?.impactedTests,
      hasSuggestedScenarios: !!result?.suggestedScenarios,
      hasHeatmap: !!result?.heatmap
    });

    if (!result) {
      return res.status(500).json({ error: 'Analysis returned empty result' });
    }

    console.log('Sending result to client');
    res.set('Content-Type', 'application/json');
    res.json(result);
  } catch (error) {
    console.error('Analysis error:', error);
    const errorMessage = (error as Error).message || 'Unknown error occurred';
    console.error('Error details:', errorMessage);
    res.status(500).json({ error: errorMessage });
  }
});

// Health check for analyser
router.get('/status', (req: Request, res: Response) => {
  const hasAzureConfig = !!process.env.AZURE_OPENAI_API_KEY && !!process.env.AZURE_OPENAI_API_URL && !!process.env.AZURE_OPENAI_API_VERSION && !!process.env.AZURE_OPENAI_MODEL;
  res.json({
    status: 'ready',
    openai: hasAzureConfig ? 'configured' : 'not configured',
    message: hasAzureConfig 
      ? 'Analyser is ready' 
      : 'Set Azure OpenAI environment variables to enable AI analysis',
  });
});

export { router as analyseRoutes };
