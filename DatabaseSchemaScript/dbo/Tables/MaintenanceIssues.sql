CREATE TABLE dbo.MaintenanceIssues (
    Id NVARCHAR(40) PRIMARY KEY,
    Zone NVARCHAR(120) NOT NULL,
    Equipment NVARCHAR(160) NOT NULL,
    Description NVARCHAR(500) NOT NULL,
    Severity NVARCHAR(20) NOT NULL,
    ReportedBy NVARCHAR(120) NOT NULL,
    Status NVARCHAR(30) NOT NULL,
    EstimatedCost INT NOT NULL,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);


