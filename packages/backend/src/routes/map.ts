import { Router, Request, Response } from 'express';
import { existsSync } from 'fs';
import { TestCodeMapper, TestCodeMapRequest } from '../analyser/test-code-mapper';

const router = Router();

router.post('/build', (req: Request, res: Response) => {
  const body = req.body as TestCodeMapRequest;

  if (!body.featurePath) {
    return res.status(400).json({ error: 'featurePath is required' });
  }
  if (!existsSync(body.featurePath)) {
    return res.status(404).json({ error: 'featurePath does not exist' });
  }
  if (body.appPath && !existsSync(body.appPath)) {
    return res.status(404).json({ error: 'appPath does not exist' });
  }
  if (body.testPath && !existsSync(body.testPath)) {
    return res.status(404).json({ error: 'testPath does not exist' });
  }

  const result = new TestCodeMapper().build(body);
  res.json(result);
});

export { router as mapRoutes };
