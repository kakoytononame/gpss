namespace GpssStudio.Simulation.Runtime;

/// <summary>Single block occupancy or queue content change recorded for 3D scene playback.</summary>
public sealed record SceneEvent(
    double Time,
    int Transaction,
    int Block,
    string Kind,
    string Name,
    int Delta);

/// <summary>Immutable snapshot of captured scene events for a simulation session.</summary>
public sealed record SceneLogSnapshot(
    IReadOnlyList<SceneEvent> Events,
    bool Truncated)
{
    public static SceneLogSnapshot Empty { get; } = new([], false);
}

/// <summary>
/// Bounded chronological log of block occupancy and queue changes for 3D scene playback.
/// Instantiated only when scene capture is enabled for a session so disabled runs incur no allocation overhead.
/// </summary>
public sealed class SceneRecorder
{
    public const int MaxEvents = 50_000;

    private readonly List<SceneEvent> _events = [];
    private bool _truncated;

    public int Count => _events.Count;
    public bool Truncated => _truncated;

    public void RecordBlock(double time, int transaction, int block, string operation, int delta) =>
        Record(time, transaction, block, "block", operation, delta);

    public void RecordQueue(double time, int transaction, int block, string queueName, int delta) =>
        Record(time, transaction, block, "queue", queueName, delta);

    private void Record(double time, int transaction, int block, string kind, string name, int delta)
    {
        if (_truncated)
        {
            return;
        }

        if (_events.Count >= MaxEvents)
        {
            _truncated = true;
            return;
        }

        _events.Add(new SceneEvent(time, transaction, block, kind, name, delta));
    }

    public SceneLogSnapshot Snapshot() =>
        _events.Count == 0 && !_truncated
            ? SceneLogSnapshot.Empty
            : new SceneLogSnapshot(_events.ToList(), _truncated);

    public void Clear()
    {
        _events.Clear();
        _truncated = false;
    }
}
