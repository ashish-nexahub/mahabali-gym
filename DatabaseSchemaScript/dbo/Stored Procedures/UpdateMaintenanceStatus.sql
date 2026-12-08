CREATE PROCEDURE dbo.UpdateMaintenanceStatus
    @IssueId NVARCHAR(40),
    @Status NVARCHAR(30)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.MaintenanceIssues SET Status = @Status WHERE Id = @IssueId;
    IF @Status = 'Resolved'
    BEGIN
        DECLARE @Eq NVARCHAR(160), @Zone NVARCHAR(120);
        SELECT @Eq = Equipment, @Zone = Zone FROM dbo.MaintenanceIssues WHERE Id = @IssueId;
        INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
        VALUES (
            CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
            CONCAT('Maintenance Resolved: ', @Eq),
            CONCAT('Equipment in ', @Zone, ' cleared for operation.'),
            'success', 'all', 0
        );
    END
    SELECT * FROM dbo.MaintenanceIssues WHERE Id = @IssueId;
END

