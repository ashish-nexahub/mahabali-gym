CREATE PROCEDURE dbo.DeleteExpense
    @ExpenseId NVARCHAR(40),
    @Actor NVARCHAR(100) = 'ADMIN-01'
AS
BEGIN
    SET NOCOUNT ON;
    -- Soft Delete only: preserves financial & CA tax audit history
    UPDATE dbo.Expenses
    SET IsDeleted = 1,
        DeletedBy = ISNULL(@Actor, 'ADMIN-01'),
        DeletedDate = SYSUTCDATETIME(),
        ModifiedBy = ISNULL(@Actor, 'ADMIN-01'),
        ModifiedDate = SYSUTCDATETIME()
    WHERE Id = @ExpenseId;

    SELECT @ExpenseId AS DeletedId;
END

