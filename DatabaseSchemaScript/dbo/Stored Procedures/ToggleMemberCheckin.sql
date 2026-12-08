CREATE PROCEDURE dbo.ToggleMemberCheckin
    @MemberId NVARCHAR(40),
    @LogDate NVARCHAR(20),
    @LogTime NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @CheckedIn BIT;
    DECLARE @Name NVARCHAR(120);

    SELECT @CheckedIn = CheckedIn, @Name = Name FROM dbo.Members WHERE Id = @MemberId;
    IF @Name IS NULL RETURN;

    DECLARE @NextState BIT = CASE WHEN @CheckedIn = 1 THEN 0 ELSE 1 END;

    UPDATE dbo.Members
    SET CheckedIn = @NextState,
        TotalCheckins = CASE WHEN @NextState = 1 THEN TotalCheckins + 1 ELSE TotalCheckins END,
        StreakDays = CASE WHEN @NextState = 1 THEN StreakDays + 1 ELSE StreakDays END
    WHERE Id = @MemberId;

    UPDATE dbo.GymInfo
    SET CurrentOccupancy = CASE
        WHEN @NextState = 1 AND CurrentOccupancy < MaxCapacity THEN CurrentOccupancy + 1
        WHEN @NextState = 0 AND CurrentOccupancy > 0 THEN CurrentOccupancy - 1
        ELSE CurrentOccupancy
    END;

    INSERT INTO dbo.AttendanceLogs (Id, MemberId, MemberName, Type, LogDate, LogTime, Zone)
    VALUES (
        CONCAT('ATT-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        @MemberId, @Name, CASE WHEN @NextState = 1 THEN 'Check-In' ELSE 'Check-Out' END,
        @LogDate, @LogTime, 'Main Gate QR'
    );

    SELECT * FROM dbo.Members WHERE Id = @MemberId;
END

