CREATE PROCEDURE dbo.RestoreSoftDeletedRecord
    @EntityType NVARCHAR(40),
    @RecordId NVARCHAR(40),
    @Actor NVARCHAR(100) = 'ADMIN-01'
AS
BEGIN
    SET NOCOUNT ON;
    IF @EntityType = 'Expense'
    BEGIN
        UPDATE dbo.Expenses
        SET IsDeleted = 0,
            ModifiedBy = ISNULL(@Actor, 'ADMIN-01'),
            ModifiedDate = SYSUTCDATETIME()
        WHERE Id = @RecordId;
    END
    ELSE IF @EntityType = 'Plan'
    BEGIN
        IF (SELECT COUNT(*) FROM dbo.Plans WHERE ISNULL(IsDeleted, 0) = 0) >= 4
        BEGIN
            RAISERROR('Cannot restore plan: maximum active plan capacity is 4.', 16, 1);
            RETURN;
        END
        UPDATE dbo.Plans
        SET IsDeleted = 0,
            ModifiedBy = ISNULL(@Actor, 'ADMIN-01'),
            ModifiedDate = SYSUTCDATETIME()
        WHERE Id = @RecordId;
    END

    SELECT @EntityType AS EntityType, @RecordId AS RecordId, ISNULL(@Actor, 'ADMIN-01') AS RestoredBy;
END

