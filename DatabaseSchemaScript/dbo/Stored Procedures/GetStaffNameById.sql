CREATE PROCEDURE [dbo].[GetStaffNameById]
    @StaffId NVARCHAR(40)
AS
BEGIN
    SET NOCOUNT ON;
    SELECT TOP 1 Name
    FROM dbo.Staff
    WHERE Id = @StaffId
      AND ISNULL(IsDeleted, 0) = 0;
END

