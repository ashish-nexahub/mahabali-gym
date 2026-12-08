CREATE PROCEDURE dbo.ToggleHousekeepingTask
    @TaskId NVARCHAR(40)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.HousekeepingTasks
    SET Completed = CASE WHEN Completed = 1 THEN 0 ELSE 1 END,
        LastUpdated = SYSUTCDATETIME()
    WHERE Id = @TaskId;

    SELECT * FROM dbo.HousekeepingTasks WHERE Id = @TaskId;
END

