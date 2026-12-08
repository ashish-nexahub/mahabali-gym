CREATE TABLE dbo.MaterialRequirements (
    Id NVARCHAR(40) PRIMARY KEY,
    ItemName NVARCHAR(160) NOT NULL,
    Category NVARCHAR(80) NOT NULL,
    Quantity NVARCHAR(60) NOT NULL,
    Urgency NVARCHAR(20) NOT NULL,
    Notes NVARCHAR(300) NULL,
    RequestedBy NVARCHAR(120) NOT NULL,
    Status NVARCHAR(30) NOT NULL DEFAULT 'Pending',
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);


