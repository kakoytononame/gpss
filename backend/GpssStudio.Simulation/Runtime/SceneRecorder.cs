using System.Collections;
using System.Text.Json.Serialization;

namespace GpssStudio.Simulation.Runtime;

/// <summary>Single block occupancy or queue content change recorded for 3D scene playback.</summary>
public sealed record SceneEvent(
    double Time,
    int Transaction,
    int Block,
    string Kind,
    string Name,
    int Delta);

/// <summary>
/// Immutable snapshot (full, legacy-capped, or paginated) of captured scene events for a simulation session.
/// Pagination metadata is omitted from JSON when null so legacy clients keep the exact <c>{ Events, Truncated }</c> contract.
/// </summary>
public sealed record SceneLogSnapshot(
    IReadOnlyList<SceneEvent> Events,
    bool Truncated)
{
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Offset { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Limit { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public int? Total { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? HasMore { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public long? Revision { get; init; }

    [JsonIgnore]
    internal long RecorderGeneration { get; init; }

    public static SceneLogSnapshot Empty { get; } = new([], false);

    internal SceneLogSnapshot ToLegacy()
    {
        var total = Events.Count;
        if (total == 0)
        {
            return Truncated ? new SceneLogSnapshot([], true) : Empty;
        }

        if (total <= SceneRecorder.LegacySnapshotLimit)
        {
            return Offset is null && Limit is null && Total is null && HasMore is null && Revision is null
                ? this
                : new SceneLogSnapshot(Events, Truncated);
        }

        return new SceneLogSnapshot(Slice(0, SceneRecorder.LegacySnapshotLimit), true);
    }

    internal SceneLogSnapshot ToPage(int offset, int limit, long revision)
    {
        if (offset < 0)
        {
            throw new ArgumentOutOfRangeException(nameof(offset), "Смещение журнала сцены не может быть отрицательным.");
        }

        if (limit <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(limit), "Размер страницы журнала сцены должен быть положительным числом.");
        }

        var effectiveLimit = Math.Min(limit, SceneRecorder.MaxPageLimit);
        var total = Events.Count;
        var take = offset >= total ? 0 : Math.Min(effectiveLimit, total - offset);
        var pageEvents = Slice(offset, take);
        var hasMore = offset + take < total;

        return new SceneLogSnapshot(pageEvents, Truncated)
        {
            Offset = offset,
            Limit = effectiveLimit,
            Total = total,
            HasMore = hasMore,
            Revision = revision,
        };
    }

    private IReadOnlyList<SceneEvent> Slice(int offset, int count)
    {
        if (count <= 0 || offset >= Events.Count)
        {
            return [];
        }

        var clamped = Math.Min(count, Events.Count - offset);
        if (offset == 0 && clamped == Events.Count)
        {
            return Events;
        }

        if (Events is SceneEventSlice slice)
        {
            return slice.SubSlice(offset, clamped);
        }

        var copy = new SceneEvent[clamped];
        for (var i = 0; i < clamped; i++)
        {
            copy[i] = Events[offset + i];
        }

        return copy;
    }
}

/// <summary>
/// Bounded chronological log of block occupancy and queue changes for 3D scene playback.
/// Stored in append-only fixed-size chunks so snapshots and pages never copy the entire log
/// and remain immutable across subsequent appends and CLEAR.
/// Instantiated only when scene capture is enabled for a session so disabled runs incur no allocation overhead.
/// </summary>
public sealed class SceneRecorder
{
    public const int MaxEvents = 200_000;
    public const int LegacySnapshotLimit = 50_000;
    public const int DefaultPageLimit = 5_000;
    public const int MaxPageLimit = 50_000;

    internal const int ChunkSize = 4_096;
    internal const int ChunkShift = 12;
    internal const int ChunkMask = ChunkSize - 1;
    private static readonly int MaxChunks = (MaxEvents + ChunkSize - 1) / ChunkSize;

    private SceneEvent[]?[] _chunks = new SceneEvent[MaxChunks][];
    private int _count;
    private bool _truncated;
    private long _generation;

    public int Count => _count;
    public bool Truncated => _truncated;
    public long Generation => _generation;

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

        if (_count >= MaxEvents)
        {
            _truncated = true;
            return;
        }

        var chunkIndex = _count >> ChunkShift;
        var chunk = _chunks[chunkIndex] ??= new SceneEvent[ChunkSize];
        chunk[_count & ChunkMask] = new SceneEvent(time, transaction, block, kind, name, delta);
        _count++;
    }

    public SceneLogSnapshot Snapshot() =>
        _count == 0 && !_truncated && _generation == 0
            ? SceneLogSnapshot.Empty
            : new SceneLogSnapshot(_count == 0 ? [] : new SceneEventSlice(_chunks, 0, _count), _truncated)
            {
                RecorderGeneration = _generation,
            };

    public SceneLogSnapshot LegacySnapshot() => Snapshot().ToLegacy();

    public SceneLogSnapshot SnapshotPage(int offset, int limit, long? revision = null) =>
        Snapshot().ToPage(offset, limit, revision ?? (_generation + 1));

    public void Clear()
    {
        _chunks = new SceneEvent[MaxChunks][];
        _count = 0;
        _truncated = false;
        _generation++;
    }
}

/// <summary>Zero-copy immutable view over a contiguous range of events in a chunked <see cref="SceneRecorder"/> buffer.</summary>
internal sealed class SceneEventSlice : IReadOnlyList<SceneEvent>
{
    private readonly SceneEvent[]?[] _chunks;
    private readonly int _offset;
    private readonly int _count;

    public SceneEventSlice(SceneEvent[]?[] chunks, int offset, int count)
    {
        _chunks = chunks;
        _offset = offset;
        _count = count;
    }

    public int Count => _count;

    public SceneEvent this[int index]
    {
        get
        {
            if ((uint)index >= (uint)_count)
            {
                throw new ArgumentOutOfRangeException(nameof(index));
            }

            var absolute = _offset + index;
            return _chunks[absolute >> SceneRecorder.ChunkShift]![absolute & SceneRecorder.ChunkMask];
        }
    }

    public SceneEventSlice SubSlice(int offset, int count)
    {
        if (offset < 0 || count < 0 || offset > _count || count > _count - offset)
        {
            throw new ArgumentOutOfRangeException(nameof(offset));
        }

        return new(_chunks, _offset + offset, count);
    }

    public IEnumerator<SceneEvent> GetEnumerator()
    {
        var end = _offset + _count;
        for (var absolute = _offset; absolute < end; absolute++)
        {
            yield return _chunks[absolute >> SceneRecorder.ChunkShift]![absolute & SceneRecorder.ChunkMask];
        }
    }

    IEnumerator IEnumerable.GetEnumerator() => GetEnumerator();
}
