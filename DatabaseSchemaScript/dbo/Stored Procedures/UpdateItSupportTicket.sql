CREATE PROCEDURE dbo.UpdateItSupportTicket
    @TicketId NVARCHAR(40),
    @Status NVARCHAR(30),
    @ResolutionNote NVARCHAR(400) = NULL,
    @Actor NVARCHAR(100) = 'ADMIN-01'
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.ItSupportTickets
    SET Status = @Status,
        ResolutionNote = ISNULL(@ResolutionNote, ResolutionNote),
        ModifiedBy = ISNULL(@Actor, 'ADMIN-01'),
        ModifiedDate = SYSUTCDATETIME()
    WHERE Id = @TicketId;

    DECLARE @RaisedById NVARCHAR(40), @Title NVARCHAR(200);
    SELECT @RaisedById = RaisedById, @Title = Title FROM dbo.ItSupportTickets WHERE Id = @TicketId;

    IF @RaisedById IS NOT NULL
    BEGIN
        INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, TargetUserId, IsRead, CreatedBy)
        VALUES (
            CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
            CONCAT('NexaHub Ticket ', @TicketId, ': ', @Status),
            CONCAT(@Title, CASE WHEN @ResolutionNote IS NOT NULL AND @ResolutionNote <> '' THEN CONCAT(' â€” ', @ResolutionNote) ELSE '' END),
            CASE WHEN @Status = 'Resolved' THEN 'success' ELSE 'info' END,
            'all', @RaisedById, 0, ISNULL(@Actor, 'ADMIN-01')
        );
    END

    SELECT * FROM dbo.ItSupportTickets WHERE Id = @TicketId;
END

