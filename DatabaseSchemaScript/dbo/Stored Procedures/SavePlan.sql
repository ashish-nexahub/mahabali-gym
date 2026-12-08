CREATE PROCEDURE dbo.SavePlan
    @PlanId NVARCHAR(50),
    @Name NVARCHAR(120),
    @DurationDays INT,
    @Price INT,
    @Badge NVARCHAR(60),
    @Description NVARCHAR(400),
    @FeaturesJson NVARCHAR(MAX),
    @IsRecommended BIT,
    @Actor NVARCHAR(100) = 'ADMIN-01'
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM dbo.Plans WHERE Id = @PlanId)
    BEGIN
        IF @IsRecommended = 1
            UPDATE dbo.Plans SET IsRecommended = 0 WHERE Id <> @PlanId AND ISNULL(IsDeleted, 0) = 0;

        UPDATE dbo.Plans
        SET Name = @Name,
            DurationDays = @DurationDays,
            Price = @Price,
            Badge = @Badge,
            Description = @Description,
            FeaturesJson = @FeaturesJson,
            IsRecommended = @IsRecommended,
            IsDeleted = 0,
            ModifiedBy = ISNULL(@Actor, 'ADMIN-01'),
            ModifiedDate = SYSUTCDATETIME()
        WHERE Id = @PlanId;
    END
    ELSE
    BEGIN
        IF (SELECT COUNT(*) FROM dbo.Plans WHERE ISNULL(IsDeleted, 0) = 0) >= 4
        BEGIN
            RAISERROR('Maximum plan capacity is 4. Cannot add more than 4 plans.', 16, 1);
            RETURN;
        END

        IF @IsRecommended = 1
            UPDATE dbo.Plans SET IsRecommended = 0 WHERE ISNULL(IsDeleted, 0) = 0;

        INSERT INTO dbo.Plans (Id, Name, DurationDays, Price, Badge, Description, FeaturesJson, IsRecommended, CreatedBy, IsDeleted)
        VALUES (@PlanId, @Name, @DurationDays, @Price, @Badge, @Description, @FeaturesJson, @IsRecommended, ISNULL(@Actor, 'ADMIN-01'), 0);
    END

    SELECT * FROM dbo.Plans WHERE Id = @PlanId;
END

