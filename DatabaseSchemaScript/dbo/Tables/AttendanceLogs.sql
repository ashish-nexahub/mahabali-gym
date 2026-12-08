CREATE TABLE dbo.AttendanceLogs (
    Id NVARCHAR(40) PRIMARY KEY,
    MemberId NVARCHAR(40) NOT NULL,
    MemberName NVARCHAR(120) NOT NULL,
    Type NVARCHAR(20) NOT NULL,
    LogDate NVARCHAR(20) NOT NULL,
    LogTime NVARCHAR(20) NOT NULL,
    Zone NVARCHAR(80) NOT NULL,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);


