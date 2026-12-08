CREATE PROCEDURE dbo.DeletePlan
    @PlanId NVARCHAR(50),
    @Actor NVARCHAR(100) = 'ADMIN-01'
AS
BEGIN
    SET NOCOUNT ON;
    IF (SELECT COUNT(*) FROM dbo.Plans WHERE ISNULL(IsDeleted, 0) = 0) <= 1
    BEGIN
        RAISERROR('At least 1 membership plan must remain active.', 16, 1);
        RETURN;
    END
    -- Soft Delete only: preserves plan history and audit accountability
    UPDATE dbo.Plans
    SET IsDeleted = 1,
        IsRecommended = 0,
        DeletedBy = ISNULL(@Actor, 'ADMIN-01'),
        DeletedDate = SYSUTCDATETIME(),
        ModifiedBy = ISNULL(@Actor, 'ADMIN-01'),
        ModifiedDate = SYSUTCDATETIME()
    WHERE Id = @PlanId;
    SELECT @PlanId AS DeletedId;
END

