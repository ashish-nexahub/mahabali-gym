CREATE TABLE dbo.ItSupportTickets (
    Id NVARCHAR(40) PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    Category NVARCHAR(80) NOT NULL,
    Priority NVARCHAR(20) NOT NULL,
    Description NVARCHAR(600) NOT NULL,
    RaisedById NVARCHAR(40) NOT NULL,
    RaisedByName NVARCHAR(120) NOT NULL,
    RaisedByRole NVARCHAR(20) NOT NULL,
    AssignedVendor NVARCHAR(60) NOT NULL DEFAULT 'NexaHub IT Support',
    Status NVARCHAR(30) NOT NULL DEFAULT 'Open',
    ResolutionNote NVARCHAR(400) NULL,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);


