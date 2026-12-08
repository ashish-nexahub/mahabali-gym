CREATE PROCEDURE dbo.UpdateTransactionStatus
    @TransactionId NVARCHAR(40),
    @Status NVARCHAR(30),
    @Actor NVARCHAR(100) = 'ADMIN-01'
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Transactions
    SET Status = @Status,
        ModifiedBy = ISNULL(@Actor, 'ADMIN-01'),
        ModifiedDate = SYSUTCDATETIME()
    WHERE Id = @TransactionId;
    SELECT * FROM dbo.Transactions WHERE Id = @TransactionId;
END

