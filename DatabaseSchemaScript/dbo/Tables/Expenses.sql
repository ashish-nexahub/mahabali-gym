CREATE TABLE dbo.Expenses (
    Id NVARCHAR(40) PRIMARY KEY,
    ExpenseDate NVARCHAR(20) NOT NULL,
    Category NVARCHAR(80) NOT NULL,
    Title NVARCHAR(160) NOT NULL,
    Vendor NVARCHAR(120) NULL,
    InvoiceRef NVARCHAR(60) NULL,
    BaseAmount INT NOT NULL,
    GstInputAmount INT NOT NULL DEFAULT 0,
    Amount INT NOT NULL,
    PaymentMode NVARCHAR(40) NOT NULL,
    Notes NVARCHAR(300) NULL,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);


