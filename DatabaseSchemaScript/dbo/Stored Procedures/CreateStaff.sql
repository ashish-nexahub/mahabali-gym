CREATE PROCEDURE dbo.CreateStaff
    @Role NVARCHAR(20),
    @Name NVARCHAR(120),
    @Title NVARCHAR(160),
    @Phone NVARCHAR(40),
    @Shift NVARCHAR(80),
    @Specialty NVARCHAR(200),
    @BaseSalary INT,
    @PasswordHash NVARCHAR(128)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Prefix NVARCHAR(10) = CASE WHEN @Role = 'coach' THEN 'STF-C' ELSE 'STF-H' END;
    DECLARE @NextNum INT = 10 + (SELECT COUNT(*) FROM dbo.Staff);
    DECLARE @StaffId NVARCHAR(40) = CONCAT(@Prefix, @NextNum);
    DECLARE @Email NVARCHAR(120) = CONCAT(LOWER(REPLACE(@Name, ' ', '.')), '@mahabaligym.in');
    DECLARE @Initials NVARCHAR(8) = UPPER(LEFT(@Name, 2));

    INSERT INTO dbo.Users (UserId, PasswordHash, Role, FullName, Email, Phone)
    VALUES (@StaffId, @PasswordHash, @Role, @Name, @Email, @Phone);

    INSERT INTO dbo.Staff (
        Id, Role, Name, Title, Phone, Email, Shift, Specialty, ExperienceYears,
        Rating, BaseSalary, Commission, Deductions, OnDuty, SessionsCompletedMonth, AvatarInitials
    )
    VALUES (
        @StaffId, @Role, @Name, @Title, @Phone, @Email, @Shift, @Specialty, 3,
        4.8, @BaseSalary, CASE WHEN @Role = 'coach' THEN 5000 ELSE 1000 END, 500, 1, 0, @Initials
    );

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT('New ', @Role, ' Added: ', @Name),
        CONCAT('ID ', @StaffId, ' onboarded for ', @Shift),
        'info', 'admin', 0
    );

    SELECT * FROM dbo.Staff WHERE Id = @StaffId;
END

