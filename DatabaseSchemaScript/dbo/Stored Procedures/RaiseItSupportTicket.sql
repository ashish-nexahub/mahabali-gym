CREATE PROCEDURE dbo.RaiseItSupportTicket
    @Title NVARCHAR(200),
    @Category NVARCHAR(80),
    @Priority NVARCHAR(20),
    @Description NVARCHAR(600),
    @RaisedById NVARCHAR(40),
    @RaisedByName NVARCHAR(120),
    @RaisedByRole NVARCHAR(20),
    @Actor NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @MaxNum INT = ISNULL((
        SELECT MAX(TRY_CAST(SUBSTRING(Id, 5, 20) AS INT))
        FROM dbo.ItSupportTickets
        WHERE Id LIKE 'NXH-%'
    ), 1000);
    DECLARE @TicketId NVARCHAR(40) = CONCAT('NXH-', @MaxNum + 1);

    INSERT INTO dbo.ItSupportTickets (
        Id, Title, Category, Priority, Description, RaisedById, RaisedByName, RaisedByRole, AssignedVendor, Status, CreatedBy
    )
    VALUES (
        @TicketId, @Title, @Category, @Priority, @Description, @RaisedById, @RaisedByName, @RaisedByRole,
        'NexaHub IT Support', 'Open', ISNULL(@Actor, CONCAT(@RaisedById, ' (', @RaisedByName, ')'))
    );

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, TargetUserId, IsRead, CreatedBy)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT('NexaHub IT Ticket Raised: ', @TicketId),
        CONCAT(@Title, ' (', @Priority, ') â€¢ Raised by ', @RaisedByName),
        CASE WHEN @Priority = 'Critical' THEN 'critical' ELSE 'warning' END,
        'admin', NULL, 0, ISNULL(@Actor, @RaisedById)
    );

    SELECT * FROM dbo.ItSupportTickets WHERE Id = @TicketId;
END

