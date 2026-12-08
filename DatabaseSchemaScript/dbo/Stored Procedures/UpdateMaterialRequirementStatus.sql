CREATE PROCEDURE dbo.UpdateMaterialRequirementStatus
    @RequirementId NVARCHAR(40),
    @Status NVARCHAR(30)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.MaterialRequirements SET Status = @Status WHERE Id = @RequirementId;
    DECLARE @Item NVARCHAR(160);
    SELECT @Item = ItemName FROM dbo.MaterialRequirements WHERE Id = @RequirementId;

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT('Material Request ', @Status, ': ', ISNULL(@Item, @RequirementId)),
        CONCAT('Admin marked requirement ', @RequirementId, ' as ', @Status),
        'info', 'housekeeping', 0
    );

    SELECT * FROM dbo.MaterialRequirements WHERE Id = @RequirementId;
END

