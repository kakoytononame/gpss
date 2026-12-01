import type { ExperimentRequest, ExperimentResult } from '../types/experiment';
import { createHttpClient } from './httpClient';

interface ExperimentJob {
  Id: string;
  Completed: number;
  Total: number;
  Finished: boolean;
  Result?: ExperimentResult;
  Error?: string;
}

/** Client of the experiment runner (series of runs over a factor plan). */
export function createExperimentApi(apiBaseUrl: string, fetchImpl?: typeof fetch) {
  const request = createHttpClient(apiBaseUrl, fetchImpl);
  return {
    async run(plan: ExperimentRequest, progress: (completed: number, total: number) => void, signal: AbortSignal) {
      const root = '/api/alina-gpss/studio/experiments/jobs';
      let job = (await request(root, { method: 'POST', body: JSON.stringify(plan) })) as ExperimentJob;
      const url = `${root}/${encodeURIComponent(job.Id)}`;
      let cancelSent = false;
      while (!job.Finished) {
        progress(job.Completed, job.Total);
        if (signal.aborted && !cancelSent) {
          job = (await request(`${url}/cancel`, { method: 'POST' })) as ExperimentJob;
          cancelSent = true;
        } else {
          await new Promise((resolve) => setTimeout(resolve, 200));
          job = (await request(url)) as ExperimentJob;
        }
      }
      progress(job.Completed, job.Total);
      if (!job.Result || job.Error) throw new Error(job.Error || 'Сервер не вернул результаты серии.');
      return job.Result;
    },
  };
}
