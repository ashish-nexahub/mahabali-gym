CREATE TABLE dbo.GymInfo (
    Id INT PRIMARY KEY DEFAULT 1,
    Name NVARCHAR(120) NOT NULL,
    Tagline NVARCHAR(200) NOT NULL,
    Address NVARCHAR(300) NOT NULL,
    Phone NVARCHAR(40) NOT NULL,
    Email NVARCHAR(120) NOT NULL,
    Gstin NVARCHAR(40) NOT NULL,
    MaxCapacity INT NOT NULL,
    CurrentOccupancy INT NOT NULL,
    Lat FLOAT NOT NULL,
    Lng FLOAT NOT NULL,
    GeofenceRadiusMeters INT NOT NULL DEFAULT 10,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);

