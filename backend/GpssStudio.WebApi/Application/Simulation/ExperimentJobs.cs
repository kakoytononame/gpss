using GpssStudio.Simulation.Experiments;

namespace GpssStudio.WebApi.Application.Simulation;

public sealed record ExperimentProgress(Guid Id, int Completed, int Total, bool Finished, ExperimentResult? Result = null, string? Error = null);

/// <summary>Short-lived progress handles. A cancelled series finishes its current replication and returns its completed runs.</summary>
public sealed class ExperimentJobs
{
    private sealed class Job(ExperimentProgress initial)
    {
        public ExperimentProgress Progress = initial;
        public readonly CancellationTokenSource Cancellation = new();
        public DateTime Updated = DateTime.UtcNow;
    }

    private readonly Dictionary<Guid, Job> _jobs = [];
    private readonly object _gate = new();

    public ExperimentProgress? Start(ExperimentRequest request)
    {
        var initial = new ExperimentProgress(Guid.NewGuid(), 0, ExperimentRunner.PlannedRuns(request), false);
        var job = new Job(initial);
        lock (_gate)
        {
            foreach (var (id, expired) in _jobs.Where(entry => entry.Value.Progress.Finished
                && entry.Value.Updated < DateTime.UtcNow.AddMinutes(-15)).ToArray())
            {
                _jobs.Remove(id);
                expired.Cancellation.Dispose();
            }
            if (_jobs.Values.Count(entry => !entry.Progress.Finished) >= 8) return null;
            if (_jobs.Count >= 64)
            {
                var oldest = _jobs.Where(entry => entry.Value.Progress.Finished).MinBy(entry => entry.Value.Updated);
                _jobs.Remove(oldest.Key);
                oldest.Value.Cancellation.Dispose();
            }
            _jobs.Add(initial.Id, job);
        }
        _ = Task.Run(() =>
        {
            try
            {
                var result = ExperimentRunner.Run(request, job.Cancellation.Token, completed =>
                {
                    lock (_gate) job.Progress = job.Progress with { Completed = completed };
                }, returnPartialOnCancel: true);
                lock (_gate)
                {
                    job.Progress = job.Progress with { Result = result, Finished = true };
                    job.Updated = DateTime.UtcNow;
                }
            }
            catch (Exception exception)
            {
                lock (_gate)
                {
                    job.Progress = job.Progress with { Error = exception.Message, Finished = true };
                    job.Updated = DateTime.UtcNow;
                }
            }
        });
        return initial;
    }

    public ExperimentProgress? Read(Guid id, bool cancel = false)
    {
        lock (_gate)
        {
            if (!_jobs.TryGetValue(id, out var job)) return null;
            if (cancel && !job.Progress.Finished) job.Cancellation.Cancel();
            return job.Progress;
        }
    }
}
