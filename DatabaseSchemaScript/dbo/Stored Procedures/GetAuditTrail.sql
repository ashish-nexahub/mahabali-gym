CREATE PROCEDURE dbo.GetAuditTrail
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 150 * FROM (
        SELECT 'Expense' AS EntityType, Id AS RecordId, CONCAT(Category, ': ', Title, ' (â‚¹', Amount, ')') AS RecordLabel,
               ISNULL(IsDeleted, 0) AS IsDeleted, CreatedAt, ISNULL(CreatedBy, 'SYSTEM') AS CreatedBy,
               ModifiedDate, ModifiedBy, DeletedDate, DeletedBy
        FROM dbo.Expenses
        UNION ALL
        SELECT 'Plan' AS EntityType, Id AS RecordId, CONCAT(Name, ' (â‚¹', Price, ')') AS RecordLabel,
               ISNULL(IsDeleted, 0) AS IsDeleted, CreatedAt, ISNULL(CreatedBy, 'SYSTEM') AS CreatedBy,
               ModifiedDate, ModifiedBy, DeletedDate, DeletedBy
        FROM dbo.Plans
        UNION ALL
        SELECT 'Transaction' AS EntityType, Id AS RecordId, CONCAT(ReceiptNo, ' â€¢ ', MemberName, ' (â‚¹', Amount, ' â€¢ ', Status, ')') AS RecordLabel,
               ISNULL(IsDeleted, 0) AS IsDeleted, CreatedAt, ISNULL(CreatedBy, 'SYSTEM') AS CreatedBy,
               ModifiedDate, ModifiedBy, DeletedDate, DeletedBy
        FROM dbo.Transactions
        UNION ALL
        SELECT 'Member' AS EntityType, Id AS RecordId, CONCAT(Name, ' (', PlanName, ')') AS RecordLabel,
               ISNULL(IsDeleted, 0) AS IsDeleted, CreatedAt, ISNULL(CreatedBy, 'SYSTEM') AS CreatedBy,
               ModifiedDate, ModifiedBy, DeletedDate, DeletedBy
        FROM dbo.Members
        UNION ALL
        SELECT 'Staff' AS EntityType, Id AS RecordId, CONCAT(Name, ' (', Role, ')') AS RecordLabel,
               ISNULL(IsDeleted, 0) AS IsDeleted, CreatedAt, ISNULL(CreatedBy, 'SYSTEM') AS CreatedBy,
               ModifiedDate, ModifiedBy, DeletedDate, DeletedBy
        FROM dbo.Staff
        UNION ALL
        SELECT 'IT Ticket' AS EntityType, Id AS RecordId, CONCAT(Title, ' [', Status, ']') AS RecordLabel,
               ISNULL(IsDeleted, 0) AS IsDeleted, CreatedAt, ISNULL(CreatedBy, 'SYSTEM') AS CreatedBy,
               ModifiedDate, ModifiedBy, DeletedDate, DeletedBy
        FROM dbo.ItSupportTickets
    ) AS CombinedAudit
    ORDER BY COALESCE(DeletedDate, ModifiedDate, CreatedAt) DESC;
END

