CREATE TYPE [dbo].[StaffScheduleBatchTableType] AS TABLE
(
    [StaffId]   NVARCHAR(40) NOT NULL,
    [WorkDate]  NVARCHAR(20) NOT NULL,
    [DayStatus] NVARCHAR(20) NOT NULL,
    [Notes]     NVARCHAR(300) NULL
);

