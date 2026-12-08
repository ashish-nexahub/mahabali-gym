CREATE PROCEDURE dbo.AddExpense
    @ExpenseDate NVARCHAR(20),
    @Category NVARCHAR(80),
    @Title NVARCHAR(160),
    @Vendor NVARCHAR(120) = NULL,
    @InvoiceRef NVARCHAR(60) = NULL,
    @BaseAmount INT,
    @GstInputAmount INT = 0,
    @PaymentMode NVARCHAR(40) = 'Bank Transfer / NEFT',
    @Notes NVARCHAR(300) = NULL,
    @Actor NVARCHAR(100) = 'ADMIN-01'
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @MaxNum INT = ISNULL((
        SELECT MAX(TRY_CAST(SUBSTRING(Id, 5, 20) AS INT))
        FROM dbo.Expenses
        WHERE Id LIKE 'EXP-%'
    ), 1000);
    DECLARE @Id NVARCHAR(40) = CONCAT('EXP-', @MaxNum + 1);
    DECLARE @Total INT = @BaseAmount + ISNULL(@GstInputAmount, 0);

    INSERT INTO dbo.Expenses (
        Id, ExpenseDate, Category, Title, Vendor, InvoiceRef, BaseAmount, GstInputAmount, Amount, PaymentMode, Notes, CreatedBy, IsDeleted
    )
    VALUES (
        @Id, @ExpenseDate, @Category, @Title, ISNULL(@Vendor, ''), ISNULL(@InvoiceRef, ''),
        @BaseAmount, ISNULL(@GstInputAmount, 0), @Total, @PaymentMode, ISNULL(@Notes, ''),
        ISNULL(@Actor, 'ADMIN-01'), 0
    );

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead, CreatedBy)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT('Expense Logged: ', @Title),
        CONCAT(@Category, ' â€¢ â‚¹', @Total, ' paid via ', @PaymentMode),
        'info', 'admin', 0, ISNULL(@Actor, 'ADMIN-01')
    );

    SELECT * FROM dbo.Expenses WHERE Id = @Id;
END

