CREATE TABLE dbo.Gateways (
    Id NVARCHAR(40) PRIMARY KEY,
    Name NVARCHAR(120) NOT NULL,
    Subtitle NVARCHAR(240) NOT NULL,
    Enabled BIT NOT NULL DEFAULT 1,
    Mode NVARCHAR(20) NOT NULL,
    FeePercent FLOAT NOT NULL,
    MerchantId NVARCHAR(100) NOT NULL,
    Vpa NVARCHAR(120) NOT NULL,
    SettlementCycle NVARCHAR(80) NOT NULL,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);

