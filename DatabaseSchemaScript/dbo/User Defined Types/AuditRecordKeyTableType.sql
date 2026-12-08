CREATE TYPE [dbo].[AuditRecordKeyTableType] AS TABLE
(
    [EntityType] NVARCHAR(40) NOT NULL,
    [RecordId]   NVARCHAR(40) NOT NULL
);

