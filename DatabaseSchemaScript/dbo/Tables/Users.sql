CREATE TABLE dbo.Users (
    UserId NVARCHAR(40) PRIMARY KEY,
    PasswordHash NVARCHAR(128) NOT NULL,
    Role NVARCHAR(20) NOT NULL,
    FullName NVARCHAR(120) NOT NULL,
    Email NVARCHAR(120) NULL,
    Phone NVARCHAR(40) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);


