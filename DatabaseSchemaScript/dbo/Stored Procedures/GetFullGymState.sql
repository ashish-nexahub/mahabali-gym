CREATE PROCEDURE dbo.GetFullGymState
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 1 * FROM dbo.GymInfo WHERE ISNULL(IsDeleted, 0) = 0;
    SELECT * FROM dbo.Plans WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY Price ASC;
    SELECT * FROM dbo.Staff WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY Role, Name;
    SELECT * FROM dbo.Members WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY JoinDate DESC, Id DESC;
    SELECT * FROM dbo.Transactions WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedAt DESC;
    SELECT * FROM dbo.SalarySlips WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY PaidAt DESC;
    SELECT * FROM dbo.HousekeepingTasks WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY Completed ASC, Id ASC;
    SELECT * FROM dbo.MaintenanceIssues WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedAt DESC;
    SELECT TOP 60 * FROM dbo.Notifications WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedAt DESC;
    SELECT * FROM dbo.Gateways WHERE ISNULL(IsDeleted, 0) = 0;
    SELECT TOP 50 * FROM dbo.AttendanceLogs WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedAt DESC;
    SELECT TOP 80 * FROM dbo.StaffPunchLogs WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedAt DESC;
    SELECT * FROM dbo.MaterialRequirements WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedAt DESC;
    SELECT * FROM dbo.StaffAttendanceCalendar WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY WorkDate DESC;
    SELECT * FROM dbo.ItSupportTickets WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY CreatedAt DESC;
    SELECT * FROM dbo.Expenses WHERE ISNULL(IsDeleted, 0) = 0 ORDER BY ExpenseDate DESC, CreatedAt DESC;
END

