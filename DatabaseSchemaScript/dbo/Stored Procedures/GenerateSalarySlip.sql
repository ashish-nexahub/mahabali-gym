CREATE PROCEDURE dbo.GenerateSalarySlip
    @StaffId NVARCHAR(40),
    @Month NVARCHAR(40),
    @BonusOrCommission INT = NULL,
    @Deductions INT = NULL,
    @PaymentMode NVARCHAR(80) = 'NEFT / Bank Transfer'
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @Name NVARCHAR(120), @Role NVARCHAR(20), @Base INT, @DefBonus INT, @DefDeduct INT;
    SELECT @Name = Name, @Role = Role, @Base = BaseSalary, @DefBonus = Commission, @DefDeduct = Deductions
    FROM dbo.Staff WHERE Id = @StaffId;
    IF @Name IS NULL RETURN;

    DECLARE @Bonus INT = ISNULL(@BonusOrCommission, @DefBonus);
    DECLARE @Deduct INT = ISNULL(@Deductions, @DefDeduct);
    DECLARE @NetPay INT = CASE WHEN (@Base + @Bonus - @Deduct) > 0 THEN (@Base + @Bonus - @Deduct) ELSE 0 END;
    DECLARE @SlipId NVARCHAR(40) = CONCAT('SAL-', RIGHT(REPLACE(NEWID(), '-', ''), 6));

    INSERT INTO dbo.SalarySlips (
        Id, StaffId, StaffName, Role, Month, BasePay, BonusOrCommission, Deductions, NetPay, Status, PaymentMode
    )
    VALUES (
        @SlipId, @StaffId, @Name, @Role, @Month, @Base, @Bonus, @Deduct, @NetPay, 'Paid', @PaymentMode
    );

    INSERT INTO dbo.Notifications (Id, Title, Message, Severity, Audience, IsRead)
    VALUES (
        CONCAT('NTF-', RIGHT(REPLACE(NEWID(), '-', ''), 6)),
        CONCAT('Salary Slip Issued: ', @Name),
        CONCAT('Net â‚¹', @NetPay, ' credited for ', @Month),
        'success', @Role, 0
    );

    SELECT * FROM dbo.SalarySlips WHERE Id = @SlipId;
END

