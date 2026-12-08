CREATE PROCEDURE dbo.CreateHousekeepingTask
    @Zone NVARCHAR(120),
    @Task NVARCHAR(300),
    @AssignedTo NVARCHAR(120),
    @ShiftSlot NVARCHAR(40),
    @Priority NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @TaskId NVARCHAR(40) = CONCAT('HK-', 10 + (SELECT COUNT(*) FROM dbo.HousekeepingTasks));
    INSERT INTO dbo.HousekeepingTasks (Id, Zone, Task, AssignedTo, ShiftSlot, Priority, Completed)
    VALUES (@TaskId, @Zone, @Task, @AssignedTo, @ShiftSlot, @Priority, 0);

    SELECT * FROM dbo.HousekeepingTasks WHERE Id = @TaskId;
END

