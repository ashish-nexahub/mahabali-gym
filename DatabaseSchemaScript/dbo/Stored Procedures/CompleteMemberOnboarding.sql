CREATE PROCEDURE dbo.CompleteMemberOnboarding
    @MemberId NVARCHAR(40),
    @EmergencyContactName NVARCHAR(120),
    @EmergencyContactPhone NVARCHAR(40),
    @AadhaarNo NVARCHAR(20),
    @Address NVARCHAR(300),
    @WeightKg FLOAT,
    @HeightCm FLOAT,
    @RestingBpm INT,
    @SignedName NVARCHAR(120),
    @Actor NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Members
    SET EmergencyContactName = @EmergencyContactName,
        EmergencyContactPhone = @EmergencyContactPhone,
        AadhaarNo = @AadhaarNo,
        Address = @Address,
        WeightKg = ISNULL(@WeightKg, WeightKg),
        HeightCm = ISNULL(@HeightCm, HeightCm),
        RestingBpm = @RestingBpm,
        HealthDeclarationAccepted = 1,
        TermsAccepted = 1,
        SignedName = @SignedName,
        SignedAt = SYSUTCDATETIME(),
        OnboardingComplete = 1,
        ModifiedBy = ISNULL(@Actor, @MemberId),
        ModifiedDate = SYSUTCDATETIME()
    WHERE Id = @MemberId;

    DECLARE @Name NVARCHAR(120);
    SELECT @Name = Name FROM dbo.Members WHERE Id = @MemberId;

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT('Onboarding Signed: ', ISNULL(@Name, @MemberId)),
        'Health declaration & Week-1 Starter Guide activated. Ready for Admin Coach Assignment.',
        'info', 'admin', 0
    );

    SELECT * FROM dbo.Members WHERE Id = @MemberId;
END

