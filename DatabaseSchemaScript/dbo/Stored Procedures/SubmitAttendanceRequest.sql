CREATE PROCEDURE dbo.SubmitAttendanceRequest
    @StaffId NVARCHAR(40),
    @WorkDate NVARCHAR(20),
    @RequestType NVARCHAR(20), -- Leave | Regularize | Half-Day
    @Reason NVARCHAR(300)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Name NVARCHAR(120), @Role NVARCHAR(20);
    SELECT @Name = Name, @Role = Role FROM dbo.Staff WHERE Id = @StaffId;
    IF @Name IS NULL RETURN;

    IF EXISTS (SELECT 1 FROM dbo.StaffAttendanceCalendar WHERE StaffId = @StaffId AND WorkDate = @WorkDate)
    BEGIN
        UPDATE dbo.StaffAttendanceCalendar
        SET RequestType = @RequestType,
            RequestStatus = 'Pending',
            Reason = @Reason
        WHERE StaffId = @StaffId AND WorkDate = @WorkDate;
    END
    ELSE
    BEGIN
        INSERT INTO dbo.StaffAttendanceCalendar (
            Id, StaffId, StaffName, Role, WorkDate, DayStatus, HoursWorked, RequestType, RequestStatus, Reason
        )
        VALUES (
            CONCAT('CAL-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
            @StaffId, @Name, @Role, @WorkDate,
            CASE WHEN @RequestType = 'Leave' THEN 'Leave' WHEN @RequestType = 'Half-Day' THEN 'Half-Day' ELSE 'Regularize' END,
            CASE WHEN @RequestType = 'Regularize' THEN 8.0 WHEN @RequestType = 'Half-Day' THEN 4.0 ELSE 0 END,
            @RequestType, 'Pending', @Reason
        );
    END

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT(@RequestType, ' Request: ', @Name),
        CONCAT('Date ', @WorkDate, ' â€¢ ', @Reason),
        'warning', 'admin', 0
    );

    SELECT TOP 1 * FROM dbo.StaffAttendanceCalendar WHERE StaffId = @StaffId AND WorkDate = @WorkDate;
END

