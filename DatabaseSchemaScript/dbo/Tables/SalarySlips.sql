CREATE TABLE dbo.SalarySlips (
    Id NVARCHAR(40) PRIMARY KEY,
    StaffId NVARCHAR(40) NOT NULL,
    StaffName NVARCHAR(120) NOT NULL,
    Role NVARCHAR(20) NOT NULL,
    Month NVARCHAR(40) NOT NULL,
    BasePay INT NOT NULL,
    BonusOrCommission INT NOT NULL,
    Deductions INT NOT NULL,
    NetPay INT NOT NULL,
    Status NVARCHAR(30) NOT NULL,
    PaidAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    PaymentMode NVARCHAR(80) NOT NULL,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);

