CREATE PROCEDURE dbo.SetStaffOpenLocation
    @StaffId NVARCHAR(40),
    @OpenLocationAllowed BIT,
    @Actor NVARCHAR(100) = 'ADMIN-01'
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Staff
    SET OpenLocationAllowed = @OpenLocationAllowed,
        ModifiedBy = ISNULL(@Actor, 'ADMIN-01'),
        ModifiedDate = SYSUTCDATETIME()
    WHERE Id = @StaffId;

    DECLARE @Name NVARCHAR(120), @Role NVARCHAR(20);
    SELECT @Name = Name, @Role = Role FROM dbo.Staff WHERE Id = @StaffId;
    IF @Name IS NULL RETURN;

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, TargetUserId, IsRead, CreatedBy)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CASE WHEN @OpenLocationAllowed = 1
            THEN CONCAT('Open Location Authority Granted: ', @Name)
            ELSE CONCAT('Geofence Enforced for ', @Name)
        END,
        CASE WHEN @OpenLocationAllowed = 1
            THEN 'Admin authorized remote/open-location GPS Punch-In and Punch-Out.'
            ELSE 'Admin switched attendance back to strict gym geofence perimeter.'
        END,
        CASE WHEN @OpenLocationAllowed = 1 THEN 'success' ELSE 'info' END,
        @Role, @StaffId, 0, ISNULL(@Actor, 'ADMIN-01')
    );

    SELECT * FROM dbo.Staff WHERE Id = @StaffId;
END

