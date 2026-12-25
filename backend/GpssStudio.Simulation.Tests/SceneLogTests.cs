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
    public void Truncation_CapsAt200000Events_SetsTruncatedOnlyOnOverflow_AndResetsOnClear()
    {
        // Each transaction emits 4 events: GENERATE (+1, -1) and TERMINATE (+1, -1).
        const string model = """
                  GENERATE 1
                  TERMINATE 1
            """;

        var (exactSession, _) = SimulationSession.Create(model, "Граница", captureScene: true);
        Assert.NotNull(exactSession);

        // Exactly 50,000 * 4 = 200,000 events -> fits limit, Truncated == false.
        var exactResult = exactSession.Execute("START 50000");
        Assert.True(exactResult.Success, exactResult.RuntimeError);
        var exactScene = exactSession.SceneSnapshot();
        Assert.Equal(SceneRecorder.MaxEvents, exactScene.Events.Count);
        Assert.False(exactScene.Truncated);
        Assert.Equal(new SceneEvent(50000, 50000, 2, "block", "TERMINATE", -1), exactScene.Events[^1]);

        // Legacy unpaginated snapshot stays capped at 50,000 events and marks Truncated == true.
        var legacyFromFull = exactSession.SceneLegacySnapshot();
        Assert.Equal(SceneRecorder.LegacySnapshotLimit, legacyFromFull.Events.Count);
        Assert.True(legacyFromFull.Truncated);
        Assert.Null(legacyFromFull.Offset);
        Assert.Null(legacyFromFull.Limit);
        Assert.Null(legacyFromFull.Total);
        Assert.Null(legacyFromFull.HasMore);
        Assert.Null(legacyFromFull.Revision);
        Assert.Equal(exactScene.Events[0], legacyFromFull.Events[0]);
        Assert.Equal(exactScene.Events[SceneRecorder.LegacySnapshotLimit - 1], legacyFromFull.Events[^1]);

        // One more transaction pushes over 200,000 -> Truncated == true, count stays 200,000.
        var overflowResult = exactSession.Execute("START 1");
        Assert.True(overflowResult.Success, overflowResult.RuntimeError);
        var overflowScene = exactSession.SceneSnapshot();
        Assert.Equal(SceneRecorder.MaxEvents, overflowScene.Events.Count);
        Assert.True(overflowScene.Truncated);
        Assert.Equal(new SceneEvent(1, 1, 1, "block", "GENERATE", 1), overflowScene.Events[0]);
        Assert.Equal(new SceneEvent(50000, 50000, 2, "block", "TERMINATE", -1), overflowScene.Events[^1]);

        // Previously taken snapshot remains immutable after overflow and CLEAR.
        Assert.False(exactScene.Truncated);

        // CLEAR resets Truncated back to false and allows capturing a fresh run.
        exactSession.Execute("CLEAR");
        var cleared = exactSession.SceneSnapshot();
        Assert.Empty(cleared.Events);
        Assert.False(cleared.Truncated);
        Assert.Equal(SceneRecorder.MaxEvents, exactScene.Events.Count);
        Assert.Equal(new SceneEvent(50000, 50000, 2, "block", "TERMINATE", -1), exactScene.Events[^1]);

        exactSession.Execute("START 1");
        var restarted = exactSession.SceneSnapshot();
        Assert.Equal(4, restarted.Events.Count);
        Assert.False(restarted.Truncated);
    }

    [Fact]
    public void LegacySnapshot_Exact50000Events_IsNotTruncated_AndOmitsPagingMetadataInJson()
    {
        const string model = """
                  GENERATE 1
                  TERMINATE 1
            """;

        var (session, _) = SimulationSession.Create(model, "Совместимость", captureScene: true);
        Assert.NotNull(session);

        // 12,500 * 4 = 50,000 events -> fits legacy limit without truncation.
        var result = session.Execute("START 12500");
        Assert.True(result.Success, result.RuntimeError);

        var legacy = session.SceneLegacySnapshot();
        Assert.Equal(SceneRecorder.LegacySnapshotLimit, legacy.Events.Count);
        Assert.False(legacy.Truncated);

        var json = JsonSerializer.Serialize(legacy, new JsonSerializerOptions { PropertyNamingPolicy = null });
        using var doc = JsonDocument.Parse(json);
        Assert.False(doc.RootElement.GetProperty("Truncated").GetBoolean());
        Assert.False(doc.RootElement.TryGetProperty("Offset", out _));
        Assert.False(doc.RootElement.TryGetProperty("Limit", out _));
        Assert.False(doc.RootElement.TryGetProperty("Total", out _));
        Assert.False(doc.RootElement.TryGetProperty("HasMore", out _));
        Assert.False(doc.RootElement.TryGetProperty("Revision", out _));

        // 1 more transaction -> 50,004 events stored without full-log truncation, but legacy view caps at 50,000 + Truncated=true.
        session.Execute("START 1");
        var cappedLegacy = session.SceneLegacySnapshot();
        Assert.Equal(SceneRecorder.LegacySnapshotLimit, cappedLegacy.Events.Count);
        Assert.True(cappedLegacy.Truncated);

        var full = session.SceneSnapshot();
        Assert.Equal(SceneRecorder.LegacySnapshotLimit + 4, full.Events.Count);
        Assert.False(full.Truncated);
    }

    [Fact]
    public void ScenePage_SlicesAcrossChunks_PreservesImmutability_AndAdvancesRevisionOnResetAndClear()
    {
        const string model = """
                  GENERATE 1
                  TERMINATE 1
            """;

        var (session, _) = SimulationSession.Create(model, "Страницы", captureScene: true);
        Assert.NotNull(session);

        // 3,100 * 4 = 12,400 events -> crosses multiple 4096-event chunks and 3 pages of 5,000.
        Assert.True(session.Execute("START 3100").Success);

        var page1 = session.ScenePage(0, 5_000);
        var page2 = session.ScenePage(5_000, 5_000);
        var page3 = session.ScenePage(10_000, 5_000);
        var beyond = session.ScenePage(15_000, 5_000);

        Assert.Equal(5_000, page1.Events.Count);
        Assert.Equal(0, page1.Offset);
        Assert.Equal(5_000, page1.Limit);
        Assert.Equal(12_400, page1.Total);
        Assert.True(page1.HasMore);
        Assert.False(page1.Truncated);
        Assert.NotNull(page1.Revision);

        Assert.Equal(5_000, page2.Events.Count);
        Assert.Equal(5_000, page2.Offset);
        Assert.True(page2.HasMore);
        Assert.Equal(page1.Revision, page2.Revision);

        Assert.Equal(2_400, page3.Events.Count);
        Assert.Equal(10_000, page3.Offset);
        Assert.False(page3.HasMore);
        Assert.Equal(page1.Revision, page3.Revision);

        Assert.Empty(beyond.Events);
        Assert.False(beyond.HasMore);
        Assert.Equal(12_400, beyond.Total);
        Assert.Equal(page1.Revision, beyond.Revision);

        var combined = page1.Events.Concat(page2.Events).Concat(page3.Events).ToList();
        Assert.Equal(session.SceneSnapshot().Events, combined);

        // Appending more events does not change previously captured pages or bump Revision.
        Assert.True(session.Execute("START 10").Success);
        var afterAppend = session.ScenePage(12_400, 5_000);
        Assert.Equal(40, afterAppend.Events.Count);
        Assert.Equal(page1.Revision, afterAppend.Revision);
        Assert.Equal(5_000, page1.Events.Count);
        Assert.Equal(2_400, page3.Events.Count);

        // RESET preserves history but advances Revision so an in-flight paged reader restarts cleanly.
        Assert.True(session.Execute("RESET").Success);
        var afterReset = session.ScenePage(0, 5_000);
        Assert.True(afterReset.Revision > page1.Revision);
        Assert.Equal(12_440, afterReset.Total);

        // CLEAR empties log and advances Revision again; earlier page1 slice stays immutable.
        var savedFirstEvent = page1.Events[0];
        var savedLastPage1Event = page1.Events[^1];
        Assert.True(session.Execute("CLEAR").Success);
        var afterClear = session.ScenePage(0, 5_000);
        Assert.True(afterClear.Revision > afterReset.Revision);
        Assert.Empty(afterClear.Events);
        Assert.Equal(0, afterClear.Total);
        Assert.False(afterClear.HasMore);
        Assert.Equal(savedFirstEvent, page1.Events[0]);
        Assert.Equal(savedLastPage1Event, page1.Events[^1]);

        // Clamps oversized limit and rejects invalid offset/limit.
        var clamped = session.ScenePage(0, SceneRecorder.MaxPageLimit + 1_000);
        Assert.Equal(SceneRecorder.MaxPageLimit, clamped.Limit);
        Assert.Throws<ArgumentOutOfRangeException>(() => session.ScenePage(-1, 5_000));
        Assert.Throws<ArgumentOutOfRangeException>(() => session.ScenePage(0, 0));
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
