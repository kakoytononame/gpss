using System.Text.Json;
using GpssStudio.Simulation.Runtime;

namespace GpssStudio.Simulation.Tests;

public sealed class SceneLogTests
{
    private const string SingleServer = """
                GENERATE 10
                QUEUE    WAIT
                SEIZE    SERVER
                DEPART   WAIT
                ADVANCE  5
                RELEASE  SERVER
                TERMINATE 1
        """;

    [Fact]
    public void CaptureScene_IsDisabledByDefault_AndDoesNotChangeStandardReport()
    {
        var model = SingleServer + "\n START 5";

        var (defaultSession, defaultResult) = SimulationSession.Create(model, "Отчёт");
        var (capturedSession, capturedResult) = SimulationSession.Create(model, "Отчёт", captureScene: true);

        Assert.NotNull(defaultSession);
        Assert.NotNull(capturedSession);
        Assert.False(defaultSession.Engine.CaptureScene);
        Assert.True(capturedSession.Engine.CaptureScene);

        var defaultScene = defaultSession.SceneSnapshot();
        Assert.Empty(defaultScene.Events);
        Assert.False(defaultScene.Truncated);

        // Subsequent interactive commands in a non-capturing session still produce no scene log.
        defaultSession.Execute("START 2");
        defaultSession.Execute("RESET");
        defaultSession.Execute("CLEAR");
        defaultSession.Execute("START 1");
        Assert.Empty(defaultSession.SceneSnapshot().Events);
        Assert.False(defaultSession.SceneSnapshot().Truncated);

        // Standard report sections and charts remain identical with or without scene capture.
        Assert.Equal(defaultResult.Clock, capturedResult.Clock);
        Assert.Equal(defaultResult.Report!.Sections.Count, capturedResult.Report!.Sections.Count);
        for (var i = 0; i < defaultResult.Report.Sections.Count; i++)
        {
            var expected = defaultResult.Report.Sections[i];
            var actual = capturedResult.Report.Sections[i];
            Assert.Equal(expected.Id, actual.Id);
            Assert.Equal(expected.Columns, actual.Columns);
            Assert.Equal(expected.Rows, actual.Rows);
        }

        Assert.Equal(defaultResult.Report.Charts.BlockEntries, capturedResult.Report.Charts.BlockEntries);
        Assert.Equal(defaultResult.Report.Charts.FacilityUtilization, capturedResult.Report.Charts.FacilityUtilization);
        Assert.Equal(defaultResult.Report.Charts.QueueAverageContent, capturedResult.Report.Charts.QueueAverageContent);
    }

    [Fact]
    public void BlockEvents_RecordExactNumbersOrderAndUnroundedAbsoluteClock_BeforeControlStatements()
    {
        const string model = """
                  GENERATE (1/3),,,1
                  ADVANCE  (1/7)
                  TERMINATE 1
                  START 1
            """;

        var (session, result) = SimulationSession.Create(model, "Точность", captureScene: true);
        Assert.NotNull(session);
        Assert.True(result.Success, result.RuntimeError);

        var scene = session.SceneSnapshot();
        Assert.False(scene.Truncated);

        var t1 = 1.0 / 3.0;
        var t2 = t1 + (1.0 / 7.0);
        Assert.Equal(t2, session.Engine.AbsoluteClock);

        Assert.Equal(
            [
                new SceneEvent(t1, 1, 1, "block", "GENERATE", 1),
                new SceneEvent(t1, 1, 1, "block", "GENERATE", -1),
                new SceneEvent(t1, 1, 2, "block", "ADVANCE", 1),
                new SceneEvent(t2, 1, 2, "block", "ADVANCE", -1),
                new SceneEvent(t2, 1, 3, "block", "TERMINATE", 1),
                new SceneEvent(t2, 1, 3, "block", "TERMINATE", -1),
            ],
            scene.Events);

        // Verify PascalCase JSON contract (PropertyNamingPolicy = null as in WebApi).
        var json = JsonSerializer.Serialize(scene, new JsonSerializerOptions { PropertyNamingPolicy = null });
        using var document = JsonDocument.Parse(json);
        var root = document.RootElement;
        Assert.False(root.GetProperty("Truncated").GetBoolean());
        var first = root.GetProperty("Events")[0];
        Assert.Equal(t1, first.GetProperty("Time").GetDouble());
        Assert.Equal(1, first.GetProperty("Transaction").GetInt32());
        Assert.Equal(1, first.GetProperty("Block").GetInt32());
        Assert.Equal("block", first.GetProperty("Kind").GetString());
        Assert.Equal("GENERATE", first.GetProperty("Name").GetString());
        Assert.Equal(1, first.GetProperty("Delta").GetInt32());
    }

    [Fact]
    public void QueueEvents_RecordActualQueueNameSignedUnitsAndCurrentBlock()
    {
        const string model = """
            WAIT      EQU 1
                      GENERATE 5,,,1
                      QUEUE    WAIT,3
                      ADVANCE  2
                      DEPART   1,2
                      EXECUTE  DEP_LAST
                      TERMINATE 1
            DEP_LAST  DEPART   WAIT,1
                      START 1
            """;

        var (session, result) = SimulationSession.Create(model, "Очередь", captureScene: true);
        Assert.NotNull(session);
        Assert.True(result.Success, result.RuntimeError);

        var queueEvents = session.SceneSnapshot().Events.Where(item => item.Kind == "queue").ToList();
        Assert.Equal(
            [
                new SceneEvent(5, 1, 2, "queue", "WAIT", 3),
                new SceneEvent(7, 1, 4, "queue", "WAIT", -2),
                new SceneEvent(7, 1, 5, "queue", "WAIT", -1),
            ],
            queueEvents);
    }

    [Fact]
    public void BlockOccupancy_TracksRefusedWaitServiceAndSplitAssembleAccurately()
    {
        // Arrivals at 2, 4; service 3: Tx 1 occupies ADVANCE [2..5], Tx 2 waits in QUEUE [4..5] while refused by SEIZE.
        var model = SingleServer.Replace("GENERATE 10", "GENERATE 2").Replace("ADVANCE  5", "ADVANCE  3") + "\n START 2";
        var (session, result) = SimulationSession.Create(model, "Пребывание", captureScene: true);
        Assert.NotNull(session);
        Assert.True(result.Success, result.RuntimeError);

        var events = session.SceneSnapshot().Events;

        // At t=4 (after all t<=4 events), Tx 1 is in ADVANCE (block 5) and Tx 2 is waiting in QUEUE (block 2), NOT in SEIZE (block 3).
        var atT4 = BlockOccupancyAt(events, 4.0);
        Assert.Equal(1, atT4.GetValueOrDefault(5));
        Assert.Equal(1, atT4.GetValueOrDefault(2));
        Assert.Equal(0, atT4.GetValueOrDefault(3));
        Assert.Equal(1, QueueContentAt(events, "WAIT", 4.0));

        // Tx 2 must not enter SEIZE (block 3) before t=5.
        var tx2Seize = events.Single(item => item.Transaction == 2 && item.Kind == "block" && item.Block == 3 && item.Delta == 1);
        Assert.Equal(5, tx2Seize.Time);

        // At t=6 (after Tx 1 terminated at 5 and Tx 2 entered ADVANCE at 5..8), only Tx 2 is in ADVANCE (block 5), Tx 3 arrived at 6 and waits in QUEUE (block 2).
        var atT6 = BlockOccupancyAt(events, 6.0);
        Assert.Equal(1, atT6.GetValueOrDefault(5));
        Assert.Equal(1, atT6.GetValueOrDefault(2));

        // Final occupancy of every block matches Engine.Blocks[i].CurrentCount.
        AssertOccupancyMatchesEngine(session.Engine, events);

        // SPLIT + ASSEMBLE: copies enter SPLIT (+1), exit SPLIT (-1), and destroyed copies exit ASSEMBLE (-1).
        const string splitModel = """
                  GENERATE 10,,,2
                  SPLIT    2,WORK
            WORK  ADVANCE  3
                  ASSEMBLE 3
                  TERMINATE 1
                  START 2
            """;
        var (splitSession, splitResult) = SimulationSession.Create(splitModel, "Семейства", captureScene: true);
        Assert.NotNull(splitSession);
        Assert.True(splitResult.Success, splitResult.RuntimeError);

        var splitEvents = splitSession.SceneSnapshot().Events;
        Assert.Equal(3, BlockOccupancyAt(splitEvents, 11.0).GetValueOrDefault(3));
        AssertOccupancyMatchesEngine(splitSession.Engine, splitEvents);
        AssertAllTransactionsBalanced(splitEvents);
    }

    [Fact]
    public void Reset_PreservesActiveTransactions_AndClear_ResetsLogAndContinuesCapture()
    {
        var model = SingleServer.Replace("GENERATE 10", "GENERATE 2").Replace("ADVANCE  5", "ADVANCE  3");
        var (session, _) = SimulationSession.Create(model, "Сброс", captureScene: true);
        Assert.NotNull(session);

        // After START 1 (at t=5): Tx 1 terminated; Tx 2 is still active in block 2 (QUEUE) and queue WAIT.
        var first = session.Execute("START 1");
        Assert.True(first.Success, first.RuntimeError);
        Assert.Equal(5, session.Engine.AbsoluteClock);
        Assert.Equal(1, session.Engine.Blocks[1].CurrentCount);
        Assert.Equal(1, session.Engine.Queue("WAIT").Content);

        var countBeforeReset = session.SceneSnapshot().Events.Count;
        Assert.True(countBeforeReset > 0);

        // RESET must NOT lose active transactions or clear their entry history.
        var reset = session.Execute("RESET");
        Assert.True(reset.Success, reset.RuntimeError);
        var afterReset = session.SceneSnapshot();
        Assert.Equal(countBeforeReset, afterReset.Events.Count);
        AssertOccupancyMatchesEngine(session.Engine, afterReset.Events);
        Assert.Equal(1, QueueContentAt(afterReset.Events, "WAIT", session.Engine.AbsoluteClock));

        // Continuing after RESET keeps absolute clock and cleanly exits the previously active Tx 2.
        var second = session.Execute("START 2");
        Assert.True(second.Success, second.RuntimeError);
        Assert.Equal(11, session.Engine.AbsoluteClock);
        var afterSecond = session.SceneSnapshot();
        Assert.True(afterSecond.Events.Count > countBeforeReset);
        AssertOccupancyMatchesEngine(session.Engine, afterSecond.Events);
        Assert.Equal(session.Engine.Queue("WAIT").Content, QueueContentAt(afterSecond.Events, "WAIT", session.Engine.AbsoluteClock));

        // CLEAR empties the scene log and resets Truncated, while keeping capture enabled for the next run.
        var clear = session.Execute("CLEAR");
        Assert.True(clear.Success, clear.RuntimeError);
        var afterClear = session.SceneSnapshot();
        Assert.Empty(afterClear.Events);
        Assert.False(afterClear.Truncated);

        var fresh = session.Execute("START 1");
        Assert.True(fresh.Success, fresh.RuntimeError);
        var afterFresh = session.SceneSnapshot();
        Assert.NotEmpty(afterFresh.Events);
        Assert.False(afterFresh.Truncated);
        Assert.Equal(1, afterFresh.Events[0].Transaction);
        Assert.Equal(2, afterFresh.Events[0].Time);
        AssertOccupancyMatchesEngine(session.Engine, afterFresh.Events);
    }

    [Fact]
    public void Truncation_CapsAt50000Events_SetsTruncatedOnlyOnOverflow_AndResetsOnClear()
    {
        // Each transaction emits 4 events: GENERATE (+1, -1) and TERMINATE (+1, -1).
        const string model = """
                  GENERATE 1
                  TERMINATE 1
            """;

        var (exactSession, _) = SimulationSession.Create(model, "Граница", captureScene: true);
        Assert.NotNull(exactSession);

        // Exactly 12,500 * 4 = 50,000 events -> fits limit, Truncated == false.
        var exactResult = exactSession.Execute("START 12500");
        Assert.True(exactResult.Success, exactResult.RuntimeError);
        var exactScene = exactSession.SceneSnapshot();
        Assert.Equal(SceneRecorder.MaxEvents, exactScene.Events.Count);
        Assert.False(exactScene.Truncated);
        Assert.Equal(new SceneEvent(12500, 12500, 2, "block", "TERMINATE", -1), exactScene.Events[^1]);

        // One more transaction pushes over 50,000 -> Truncated == true, count stays 50,000.
        var overflowResult = exactSession.Execute("START 1");
        Assert.True(overflowResult.Success, overflowResult.RuntimeError);
        var overflowScene = exactSession.SceneSnapshot();
        Assert.Equal(SceneRecorder.MaxEvents, overflowScene.Events.Count);
        Assert.True(overflowScene.Truncated);
        Assert.Equal(new SceneEvent(1, 1, 1, "block", "GENERATE", 1), overflowScene.Events[0]);
        Assert.Equal(new SceneEvent(12500, 12500, 2, "block", "TERMINATE", -1), overflowScene.Events[^1]);

        // CLEAR resets Truncated back to false and allows capturing a fresh run.
        exactSession.Execute("CLEAR");
        var cleared = exactSession.SceneSnapshot();
        Assert.Empty(cleared.Events);
        Assert.False(cleared.Truncated);

        exactSession.Execute("START 1");
        var restarted = exactSession.SceneSnapshot();
        Assert.Equal(4, restarted.Events.Count);
        Assert.False(restarted.Truncated);
    }

    private static Dictionary<int, int> BlockOccupancyAt(IReadOnlyList<SceneEvent> events, double time)
    {
        var counts = new Dictionary<int, int>();
        foreach (var item in events)
        {
            if (item.Time > time)
            {
                break;
            }

            if (item.Kind == "block")
            {
                counts[item.Block] = counts.GetValueOrDefault(item.Block) + item.Delta;
            }
        }

        return counts;
    }

    private static int QueueContentAt(IReadOnlyList<SceneEvent> events, string name, double time)
    {
        var content = 0;
        foreach (var item in events)
        {
            if (item.Time > time)
            {
                break;
            }

            if (item.Kind == "queue" && item.Name == name)
            {
                content += item.Delta;
            }
        }

        return content;
    }

    private static void AssertOccupancyMatchesEngine(SimulationEngine engine, IReadOnlyList<SceneEvent> events)
    {
        var totals = new Dictionary<int, int>();
        foreach (var item in events)
        {
            if (item.Kind != "block")
            {
                continue;
            }

            totals[item.Block] = totals.GetValueOrDefault(item.Block) + item.Delta;
            Assert.True(totals[item.Block] >= 0, $"Block {item.Block} occupancy went negative.");
        }

        foreach (var block in engine.Blocks)
        {
            Assert.Equal(block.CurrentCount, totals.GetValueOrDefault(block.Number));
        }
    }

    private static void AssertAllTransactionsBalanced(IReadOnlyList<SceneEvent> events)
    {
        var currentByTx = new Dictionary<int, int>();
        foreach (var item in events)
        {
            if (item.Kind != "block")
            {
                continue;
            }

            var current = currentByTx.GetValueOrDefault(item.Transaction);
            if (item.Delta == 1)
            {
                Assert.Equal(0, current);
                currentByTx[item.Transaction] = item.Block;
            }
            else if (item.Delta == -1)
            {
                Assert.Equal(item.Block, current);
                currentByTx[item.Transaction] = 0;
            }
        }

        Assert.All(currentByTx.Values, block => Assert.Equal(0, block));
    }
}
