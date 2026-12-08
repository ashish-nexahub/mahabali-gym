CREATE TABLE dbo.Plans (
    Id NVARCHAR(50) PRIMARY KEY,
    Name NVARCHAR(120) NOT NULL,
    DurationDays INT NOT NULL,
    Price INT NOT NULL,
    Badge NVARCHAR(60) NOT NULL,
    Description NVARCHAR(400) NOT NULL,
    FeaturesJson NVARCHAR(MAX) NOT NULL,
    IsRecommended BIT NOT NULL DEFAULT 0,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);

