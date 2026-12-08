CREATE TABLE dbo.StaffPunchLogs (
    Id NVARCHAR(40) PRIMARY KEY,
    StaffId NVARCHAR(40) NOT NULL,
    StaffName NVARCHAR(120) NOT NULL,
    Role NVARCHAR(20) NOT NULL,
    Action NVARCHAR(20) NOT NULL,
    PunchDate NVARCHAR(20) NOT NULL,
    PunchTime NVARCHAR(20) NOT NULL,
    Latitude FLOAT NOT NULL,
    Longitude FLOAT NOT NULL,
    LocationLabel NVARCHAR(200) NOT NULL,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);


