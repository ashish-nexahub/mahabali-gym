CREATE PROCEDURE dbo.MarkNotificationsRead
    @NotificationId NVARCHAR(40) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF @NotificationId IS NOT NULL
        UPDATE dbo.Notifications SET IsRead = 1 WHERE Id = @NotificationId;
    ELSE
        UPDATE dbo.Notifications SET IsRead = 1;
END

