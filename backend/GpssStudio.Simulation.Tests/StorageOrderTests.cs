namespace GpssStudio.Simulation.Tests;

public sealed class StorageOrderTests
{
    [Fact]
    public void ReturningSourceCannotPassTheFifoWaiterAtTheSameTime()
    {
        const string text = """
            SHOP STORAGE 1
            GENERATE ,,0,4
            IDLE ADVANCE 6
            QUEUE WAIT
            ENTER SHOP
            DEPART WAIT
            ADVANCE 6
            LEAVE SHOP
            TRANSFER ,IDLE
            GENERATE 49
            TERMINATE 1
            START 1
            """;
        var (session, result) = SimulationSession.Create(text, "Замкнутая очередь", captureScene: true);
        Assert.True(result.Success);
        var order = session!.SceneSnapshot().Events
            .Where(e => e.Kind == "queue" && e.Name == "WAIT" && e.Delta < 0)
            .Select(e => e.Transaction).ToArray();
        Assert.Equal(4, order.Take(4).Distinct().Count());
        Assert.Equal(order.Take(4), order.Skip(4).Take(4));
    }
}
