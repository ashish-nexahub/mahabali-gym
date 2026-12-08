CREATE PROCEDURE dbo.ReviewAttendanceRequest
    @CalendarId NVARCHAR(40),
    @Decision NVARCHAR(20) -- Approved | Rejected
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.StaffAttendanceCalendar
    SET RequestStatus = @Decision,
        DayStatus = CASE
            WHEN @Decision = 'Approved' AND RequestType = 'Regularize' THEN 'Regularize'
            WHEN @Decision = 'Approved' AND RequestType = 'Leave' THEN 'Leave'
            WHEN @Decision = 'Approved' AND RequestType = 'Half-Day' THEN 'Half-Day'
            ELSE DayStatus
        END,
        HoursWorked = CASE
            WHEN @Decision = 'Approved' AND RequestType = 'Regularize' THEN 8.0
            WHEN @Decision = 'Approved' AND RequestType = 'Half-Day' THEN 4.0
            ELSE HoursWorked
        END
    WHERE Id = @CalendarId;

    SELECT * FROM dbo.StaffAttendanceCalendar WHERE Id = @CalendarId;
END

