CREATE PROCEDURE dbo.CreateNotification
    @Title NVARCHAR(200),
    @Message NVARCHAR(500),
    @Severity NVARCHAR(20),
    @Audience NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Id NVARCHAR(40) = CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6));
    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
    VALUES (@Id, @Title, @Message, @Severity, @Audience, 0);
    SELECT * FROM dbo.Notifications WHERE Id = @Id;
END

