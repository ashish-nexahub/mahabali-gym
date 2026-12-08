CREATE PROCEDURE dbo.RequestMaterialRequirement
    @ItemName NVARCHAR(160),
    @Category NVARCHAR(80),
    @Quantity NVARCHAR(60),
    @Urgency NVARCHAR(20),
    @Notes NVARCHAR(300),
    @RequestedBy NVARCHAR(120)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Id NVARCHAR(40) = CONCAT('REQ-', 100 + (SELECT COUNT(*) FROM dbo.MaterialRequirements) + 1);
    INSERT INTO dbo.MaterialRequirements (Id, ItemName, Category, Quantity, Urgency, Notes, RequestedBy, Status)
    VALUES (@Id, @ItemName, @Category, @Quantity, @Urgency, @Notes, @RequestedBy, 'Pending');

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT('Material Requirement (', @Urgency, '): ', @ItemName),
        CONCAT('Qty: ', @Quantity, ' requested by ', @RequestedBy, '. ', ISNULL(@Notes, '')),
        CASE WHEN @Urgency = 'Urgent' THEN 'critical' ELSE 'warning' END,
        'admin', 0
    );

    SELECT * FROM dbo.MaterialRequirements WHERE Id = @Id;
END

