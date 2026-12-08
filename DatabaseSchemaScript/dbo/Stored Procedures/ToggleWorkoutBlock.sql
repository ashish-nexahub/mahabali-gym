CREATE PROCEDURE dbo.ToggleWorkoutBlock
    @MemberId NVARCHAR(40),
    @WorkoutPlanJson NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Members SET WorkoutPlanJson = @WorkoutPlanJson WHERE Id = @MemberId;
    SELECT * FROM dbo.Members WHERE Id = @MemberId;
END

