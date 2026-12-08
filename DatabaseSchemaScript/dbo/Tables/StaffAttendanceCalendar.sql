CREATE TABLE dbo.StaffAttendanceCalendar (
    Id NVARCHAR(40) PRIMARY KEY,
    StaffId NVARCHAR(40) NOT NULL,
    StaffName NVARCHAR(120) NOT NULL,
    Role NVARCHAR(20) NOT NULL,
    WorkDate NVARCHAR(20) NOT NULL,
    DayStatus NVARCHAR(20) NOT NULL, -- Present | Absent | Half-Day | Regularize | Leave
    PunchInTime NVARCHAR(20) NULL,
    PunchOutTime NVARCHAR(20) NULL,
    HoursWorked FLOAT NOT NULL DEFAULT 0,
    RequestType NVARCHAR(20) NULL,
    RequestStatus NVARCHAR(20) NULL,
    Reason NVARCHAR(300) NULL,
    [CreatedAt]    DATETIME2      NOT NULL DEFAULT (SYSUTCDATETIME()),
    [CreatedBy]    NVARCHAR(100)  NOT NULL DEFAULT ('SYSTEM'),
    [ModifiedDate] DATETIME2      NULL,
    [ModifiedBy]   NVARCHAR(100)  NULL,
    [DeletedBy]    NVARCHAR(100)  NULL,
    [DeletedDate]  DATETIME2      NULL,
    [IsDeleted]    BIT            NOT NULL DEFAULT ((0))
);

