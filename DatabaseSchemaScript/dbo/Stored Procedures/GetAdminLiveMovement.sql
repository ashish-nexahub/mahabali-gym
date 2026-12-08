CREATE PROCEDURE dbo.GetAdminLiveMovement
    @TodayDate NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        ISNULL(SUM(CASE WHEN CONVERT(NVARCHAR(10), CreatedAt, 23) = @TodayDate AND Status = 'Captured' AND ISNULL(IsDeleted, 0) = 0 THEN Amount ELSE 0 END), 0) AS TodaysRevenue,
        ISNULL(SUM(CASE WHEN Status = 'Captured' AND ISNULL(IsDeleted, 0) = 0 THEN Amount ELSE 0 END), 0) AS TotalRevenue
    FROM dbo.Transactions;

    SELECT * FROM dbo.Members WHERE CheckedIn = 1 AND ISNULL(IsDeleted, 0) = 0 ORDER BY Name;
    SELECT * FROM dbo.Staff WHERE OnDuty = 1 AND ISNULL(IsDeleted, 0) = 0 ORDER BY Role, Name;
    SELECT * FROM dbo.AttendanceLogs WHERE LogDate = @TodayDate AND ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedAt DESC;
    SELECT * FROM dbo.StaffPunchLogs WHERE PunchDate = @TodayDate AND ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedAt DESC;
END

