CREATE TABLE dbo.Notifications (
    Id NVARCHAR(40) PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    Message NVARCHAR(500) NOT NULL,
    Severity NVARCHAR(20) NOT NULL,
    Audience NVARCHAR(20) NOT NULL,
    TargetUserId NVARCHAR(40) NULL,
    IsRead BIT NOT NULL DEFAULT 0,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);


