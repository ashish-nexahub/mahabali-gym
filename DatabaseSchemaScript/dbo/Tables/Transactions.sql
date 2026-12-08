CREATE TABLE dbo.Transactions (
    Id NVARCHAR(40) PRIMARY KEY,
    ReceiptNo NVARCHAR(60) NOT NULL,
    MemberId NVARCHAR(40) NOT NULL,
    MemberName NVARCHAR(120) NOT NULL,
    Item NVARCHAR(200) NOT NULL,
    Gateway NVARCHAR(80) NOT NULL,
    MethodDetail NVARCHAR(160) NOT NULL,
    BaseAmount INT NOT NULL,
    GstAmount INT NOT NULL,
    Amount INT NOT NULL,
    Status NVARCHAR(30) NOT NULL,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);


