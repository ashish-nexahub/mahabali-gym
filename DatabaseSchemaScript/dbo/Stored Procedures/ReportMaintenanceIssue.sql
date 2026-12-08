CREATE PROCEDURE dbo.ReportMaintenanceIssue
    @Zone NVARCHAR(120),
    @Equipment NVARCHAR(160),
    @Description NVARCHAR(500),
    @Severity NVARCHAR(20),
    @ReportedBy NVARCHAR(120),
    @EstimatedCost INT
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @IssueId NVARCHAR(40) = CONCAT('MNT-', 200 + (SELECT COUNT(*) FROM dbo.MaintenanceIssues) + 1);
    INSERT INTO dbo.MaintenanceIssues (Id, Zone, Equipment, Description, Severity, ReportedBy, Status, EstimatedCost)
    VALUES (@IssueId, @Zone, @Equipment, @Description, @Severity, @ReportedBy, 'Open', ISNULL(@EstimatedCost, 1500));

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT(@Severity, ' Maintenance Alert: ', @Equipment),
        CONCAT('Reported by ', @ReportedBy, ' in ', @Zone, ': ', @Description),
        CASE WHEN @Severity = 'Critical' THEN 'critical' ELSE 'warning' END,
        'admin', 0
    );

    SELECT * FROM dbo.MaintenanceIssues WHERE Id = @IssueId;
END

