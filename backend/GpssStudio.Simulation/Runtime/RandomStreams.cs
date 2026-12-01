namespace GpssStudio.Simulation.Runtime;

public sealed record RandomSeed(int Stream, long Seed, string Source);
public sealed record RandomSettings(long Modulus, long Multiplier, long DefaultOffset, long DefaultStride,
    IReadOnlyList<RandomSeed> Streams, IReadOnlyList<RandomSeed> Overrides);

/// <summary>
/// Independent Lehmer (Park–Miller) generators, one per RN stream, reproducible from the seeds
/// so the same model always gives the same report (as in GPSS World).
/// </summary>
public sealed class RandomStreams
{
    private const long Modulus = 2147483647;
    private const long Multiplier = 48271;
    private const long DefaultOffset = 37;
    private const long DefaultStride = 1_000_003;
    private readonly Dictionary<int, long> _states = [];
    private readonly Dictionary<int, long> _seeds = [];
    private readonly Dictionary<int, string> _sources = [];
    private readonly List<RandomSeed> _overrides = [];

    public void Seed(int stream, long seed, string source)
    {
        var normalized = Math.Abs(seed % Modulus);
        _seeds[stream] = normalized == 0 ? 1 : normalized;
        _states[stream] = _seeds[stream];
        _sources[stream] = source;
        _overrides.Add(new RandomSeed(stream, _seeds[stream], source));
    }

    public RandomSettings Settings() => new(Modulus, Multiplier, DefaultOffset, DefaultStride,
        _seeds.OrderBy(item => item.Key)
            .Select(item => new RandomSeed(item.Key, item.Value, _sources.GetValueOrDefault(item.Key, "default"))).ToList(),
        _overrides.ToList());

    public void Reset()
    {
        _states.Clear();
        foreach (var (stream, seed) in _seeds)
        {
            _states[stream] = seed;
        }
    }

    public double Next(int stream)
    {
        if (!_states.TryGetValue(stream, out var state))
        {
            state = DefaultSeed(stream);
            _seeds.TryAdd(stream, state);
        }

        state = state * Multiplier % Modulus;
        _states[stream] = state;
        return (state - 1) / (double)(Modulus - 1);
    }

    private static long DefaultSeed(int stream) => DefaultOffset + DefaultStride * stream;
}
