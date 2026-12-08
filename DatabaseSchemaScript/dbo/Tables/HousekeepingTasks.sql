CREATE TABLE dbo.HousekeepingTasks (
    Id NVARCHAR(40) PRIMARY KEY,
    Zone NVARCHAR(120) NOT NULL,
    Task NVARCHAR(300) NOT NULL,
    AssignedTo NVARCHAR(120) NOT NULL,
    ShiftSlot NVARCHAR(40) NOT NULL,
    Priority NVARCHAR(20) NOT NULL,
    Completed BIT NOT NULL DEFAULT 0,
    LastUpdated DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);

