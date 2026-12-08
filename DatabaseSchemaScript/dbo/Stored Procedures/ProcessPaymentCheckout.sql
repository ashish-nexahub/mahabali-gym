CREATE PROCEDURE dbo.ProcessPaymentCheckout
    @MemberId NVARCHAR(40) = NULL,
    @MemberName NVARCHAR(120) = NULL,
    @MemberPhone NVARCHAR(40) = NULL,
    @PlanId NVARCHAR(50),
    @GatewayId NVARCHAR(40),
    @MethodDetail NVARCHAR(160),
    @CustomAmount INT = NULL,
    @ItemLabel NVARCHAR(200) = NULL,
    @Actor NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @PlanName NVARCHAR(120);
    DECLARE @DurationDays INT;
    DECLARE @PlanPrice INT;
    SELECT @PlanName = Name, @DurationDays = DurationDays, @PlanPrice = Price FROM dbo.Plans WHERE Id = @PlanId;
    IF @PlanName IS NULL
        SELECT TOP 1 @PlanId = Id, @PlanName = Name, @DurationDays = DurationDays, @PlanPrice = Price FROM dbo.Plans;

    DECLARE @GatewayName NVARCHAR(120);
    DECLARE @DefaultVpa NVARCHAR(120);
    SELECT @GatewayName = Name, @DefaultVpa = Vpa FROM dbo.Gateways WHERE Id = @GatewayId;
    IF @GatewayName IS NULL
        SELECT TOP 1 @GatewayId = Id, @GatewayName = Name, @DefaultVpa = Vpa FROM dbo.Gateways;

    DECLARE @Amount INT = ISNULL(@CustomAmount, @PlanPrice);
    DECLARE @BaseAmount INT = ROUND(@Amount / 1.18, 0);
    DECLARE @GstAmount INT = @Amount - @BaseAmount;

    IF @MemberId IS NOT NULL AND EXISTS (SELECT 1 FROM dbo.Members WHERE Id = @MemberId)
    BEGIN
        SELECT @MemberName = Name FROM dbo.Members WHERE Id = @MemberId;
        DECLARE @CurrentExp NVARCHAR(20);
        SELECT @CurrentExp = ExpiryDate FROM dbo.Members WHERE Id = @MemberId;
        DECLARE @BaseDt DATE = CASE WHEN TRY_CAST(@CurrentExp AS DATE) > CAST(SYSUTCDATETIME() AS DATE) THEN TRY_CAST(@CurrentExp AS DATE) ELSE CAST(SYSUTCDATETIME() AS DATE) END;

        UPDATE dbo.Members
        SET ExpiryDate = CONVERT(NVARCHAR(10), DATEADD(DAY, @DurationDays, @BaseDt), 23),
            Status = 'Active',
            PlanId = CASE WHEN @PlanId <> 'pt-pack' THEN @PlanId ELSE PlanId END,
            PlanName = CASE WHEN @PlanId <> 'pt-pack' THEN @PlanName ELSE PlanName END,
            ModifiedBy = ISNULL(@Actor, @MemberId),
            ModifiedDate = SYSUTCDATETIME()
        WHERE Id = @MemberId;
    END

    DECLARE @Seq INT = 46 + (SELECT COUNT(*) FROM dbo.Transactions);
    DECLARE @TxnId NVARCHAR(40) = CONCAT('TXN-', 9000 + @Seq);
    DECLARE @ReceiptNo NVARCHAR(60) = CONCAT('MBL-INV-2026-0', @Seq);

    INSERT INTO dbo.Transactions (
        Id, ReceiptNo, MemberId, MemberName, Item, Gateway, MethodDetail,
        BaseAmount, GstAmount, Amount, Status, CreatedBy
    )
    VALUES (
        @TxnId, @ReceiptNo, ISNULL(@MemberId, 'WALK-IN'), ISNULL(@MemberName, 'Guest Athlete'),
        ISNULL(@ItemLabel, @PlanName), @GatewayName, ISNULL(@MethodDetail, @DefaultVpa),
        @BaseAmount, @GstAmount, @Amount, 'Captured', ISNULL(@Actor, ISNULL(@MemberName, 'SYSTEM'))
    );

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, TargetUserId, IsRead)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT('Payment Captured: â‚¹', @Amount, ' (', @GatewayName, ')'),
        CONCAT(ISNULL(@MemberName, 'Guest'), ' â€¢ ', ISNULL(@ItemLabel, @PlanName), ' â€¢ Receipt ', @ReceiptNo),
        'success', 'admin', NULL, 0
    );

    IF @MemberId IS NOT NULL
    BEGIN
        INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, TargetUserId, IsRead)
        VALUES (
            CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
            CONCAT('Your Payment Confirmed: â‚¹', @Amount),
            CONCAT(@PlanName, ' activated â€¢ Receipt ', @ReceiptNo),
            'success', 'member', @MemberId, 0
        );
    END

    SELECT * FROM dbo.Transactions WHERE Id = @TxnId;
END

